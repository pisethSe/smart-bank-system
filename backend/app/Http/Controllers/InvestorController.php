<?php

namespace App\Http\Controllers;

use App\Services\Ledger;
use App\Services\Money;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// These are the original illustrative figures. They are never used for customer balances.
class InvestorController extends Controller
{
    private function getInvestorData()
    {
        return [
            'portfolio_value' => 2400000,
            'investments' => [
                ['name' => 'SmartBank Strategic Partnership', 'amount' => 500000, 'date' => '2023-06-15'],
                ['name' => 'SmartBank Private Equity', 'amount' => 1000000, 'date' => '2023-08-20'],
            ],
        ];
    }

    private function getRevenueData()
    {
        return [
            'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'data' => [32, 35, 38, 36, 41, 39, 44, 42, 46, 43, 48, 45.2],
        ];
    }

    private function getPerformanceMetrics()
    {
        return [
            'net_profit_margin' => 18.5,
            'operating_margin' => 22.3,
            'roe' => 14.2,
            'roa' => 1.8,
            'debt_equity_ratio' => 0.45,
            'current_ratio' => 1.32,
        ];
    }

    private function getMarketData()
    {
        return [
            'market_share' => 8.5,
            'digital_adoption' => 92,
            'customer_satisfaction' => 4.8,
            'industry_growth' => [3.2, 4.1, 5.8, 7.2, 8.9, 11.2],
        ];
    }

    private function getInvestmentOpportunities()
    {
        return [
            [
                'type' => 'Strategic Partnership',
                'description' => 'Joint venture opportunities in fintech innovation',
                'range' => [5000000, 25000000],
            ],
            [
                'type' => 'Private Equity',
                'description' => 'Direct investment in bank expansion',
                'range' => [10000000, 50000000],
            ],
            [
                'type' => 'Real Estate Partnership',
                'description' => 'Investment in branch network expansion',
                'range' => [15000000, 75000000],
            ],
        ];
    }

    private function getAvailableDocuments()
    {
        return [
            [
                'id' => 1,
                'name' => 'Annual Report 2023',
                'type' => 'Financial Report',
                'size' => '2.4 MB',
                'updated' => '2023-12-31',
                'url' => '/downloads/annual-report-2023.pdf',
            ],
            [
                'id' => 2,
                'name' => 'Investor Presentation Q4 2023',
                'type' => 'Presentation',
                'size' => '8.7 MB',
                'updated' => '2024-01-15',
                'url' => '/downloads/investor-presentation-q4-2023.pptx',
            ],
            [
                'id' => 3,
                'name' => 'Financial Projections 2024-2026',
                'type' => 'Financial Model',
                'size' => '1.2 MB',
                'updated' => '2024-02-01',
                'url' => '/downloads/financial-projections-2024-2026.xlsx',
            ],
        ];
    }

    public function data(): array
    {
        return ['revenue' => $this->getRevenueData(), 'performance' => $this->getPerformanceMetrics(), 'market' => $this->getMarketData(), 'opportunities' => $this->getInvestmentOpportunities()];
    }

    public function documents(): array
    {
        return $this->getAvailableDocuments();
    }

    public function index(Request $request): array
    {
        return $this->data() + ['portfolio' => $this->getInvestorData(), 'documents' => $this->documents(),
            'applications' => DB::table('applications')->where('user_id', $request->user()->id)->latest('id')->get(['id', 'partnership_type', 'amount', 'created_at'])];
    }

    public function apply(Request $request): array
    {
        $input = $request->validate(['partnership_type' => 'required|string|max:100', 'investment_amount' => 'required|numeric|min:0.01|max:9999999999.99', 'message' => 'required|string|max:2000']);
        $amount = Money::cents((string) $input['investment_amount']);
        $id = DB::table('applications')->insertGetId(['user_id' => $request->user()->id, 'partnership_type' => $input['partnership_type'], 'amount' => $amount, 'message' => $input['message'], 'created_at' => now()]);
        Ledger::record($request->user(), 'partnership', (string) $id);

        return ['success' => true, 'message' => 'Application submitted successfully', 'id' => $id];
    }
}
