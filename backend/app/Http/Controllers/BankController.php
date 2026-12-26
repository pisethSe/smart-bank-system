<?php

namespace App\Http\Controllers;

use App\Services\Ledger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class BankController extends Controller
{
    public function index(Request $request): array
    {
        $request->validate([
            'account' => 'nullable|integer|min:1',
            'page' => 'nullable|integer|min:1|max:1000000',
            'direction' => 'nullable|in:in,out,internal',
            'q' => 'nullable|string|max:80',
            'sort' => 'nullable|in:oldest,newest,largest',
            'recent' => 'sometimes|boolean',
        ]);
        $all = DB::table('accounts')->where('user_id', $request->user()->id)->orderBy('id')->get();
        $accounts = $all->where('status', '!=', 'closed')->values();
        $id = $request->integer('account');
        abort_if($id && ! $accounts->contains('id', $id), 404, 'This account is unavailable.');
        $ids = $id ? [$id] : $all->pluck('id')->all();
        $query = DB::table('transactions as t')
            ->leftJoin('accounts as f', 't.from_account_id', '=', 'f.id')
            ->leftJoin('accounts as d', 't.to_account_id', '=', 'd.id')
            ->where(fn ($q) => $q->whereIn('t.from_account_id', $ids)->orWhereIn('t.to_account_id', $ids))
            ->select('t.reference', 't.created_at', 't.description', 't.type', 't.amount', 't.status',
                'f.number as source', 'd.number as destination', 't.from_account_id', 't.to_account_id');
        if ($request->filled('q')) {
            $needle = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $request->input('q')).'%';
            $query->whereRaw("(t.description like ? escape '!' or t.reference like ? escape '!')", [$needle, $needle]);
        }
        if ($request->filled('direction')) {
            $direction = $request->input('direction');
            if ($direction !== 'out') {
                $query->whereIn('t.to_account_id', $ids);
            }
            if ($direction !== 'in') {
                $query->whereIn('t.from_account_id', $ids);
            }
            if ($direction !== 'internal') {
                $other = $direction === 'in' ? 't.from_account_id' : 't.to_account_id';
                $query->where(fn ($q) => $q->whereNull($other)->orWhereNotIn($other, $ids));
            }
        }
        $recent = $request->boolean('recent');
        if ($recent) {
            $query->where('t.created_at', '>=', now()->subDays(30));
        }
        if ($request->input('sort') === 'largest') {
            $query->orderByDesc('t.amount');
        }
        $order = $request->input('sort') === 'oldest' ? 'asc' : 'desc';
        $perPage = $recent ? 5 : 20;
        $page = $recent ? 1 : $request->integer('page', 1);
        $rows = $query->orderBy('t.created_at', $order)->orderBy('t.id', $order)
            ->offset(($page - 1) * $perPage)->limit($perPage + 1)->get();
        $entries = $rows->take($perPage)->map(function ($row) use ($ids) {
            $in = in_array($row->to_account_id, $ids, true);
            $out = in_array($row->from_account_id, $ids, true);
            $row->direction = $in && $out ? 'internal' : ($in ? 'in' : 'out');
            $row->source = $row->source ? substr($row->source, -4) : null;
            $row->destination = $row->destination ? substr($row->destination, -4) : null;
            unset($row->from_account_id,$row->to_account_id);

            return $row;
        });

        return ['accounts' => $accounts, 'entries' => $entries, 'more' => $rows->count() > $perPage, 'minimums' => Ledger::MINIMUMS];
    }

    private function post(Request $request, Ledger $ledger, bool $opening): array
    {
        $common = ['from' => 'required|integer|min:1', 'amount' => 'required|string|max:13', 'reference' => 'required|uuid'];
        $extra = $opening ? ['type' => ['required', Rule::in(array_keys(Ledger::MINIMUMS))]]
            : ['to' => 'required|string|max:20', 'description' => 'nullable|string|max:100'];

        return $ledger->post($request->user(), $request->validate($common + $extra), $opening);
    }

    public function transfer(Request $request, Ledger $ledger): array
    {
        return $this->post($request, $ledger, false);
    }

    public function open(Request $request, Ledger $ledger): array
    {
        return $this->post($request, $ledger, true);
    }
}
