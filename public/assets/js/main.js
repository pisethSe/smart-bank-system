'use strict';

const menu = document.getElementById('mobileMenu');
const trigger = document.getElementById('mobileMenuBtn');
const profile = document.querySelector('.profile-menu');

if (trigger) {
    trigger.addEventListener('click', () => menu.showModal());
    document.getElementById('closeMobileMenu').addEventListener('click', () => menu.close());
    menu.addEventListener('click', event => {
        if (event.target.closest('a') || event.clientX < menu.getBoundingClientRect().left) menu.close();
    });
    new ResizeObserver(() => {
        if (menu.open && !trigger.getClientRects().length) menu.close();
    }).observe(trigger);
}

if (profile) {
    document.addEventListener('click', event => {
        if (!profile.contains(event.target)) profile.open = false;
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && profile.open) {
            profile.open = false;
            profile.querySelector('summary').focus();
        }
    });
    profile.addEventListener('focusout', event => {
        if (event.relatedTarget && !profile.contains(event.relatedTarget)) profile.open = false;
    });
}

document.querySelectorAll('form[data-progress]').forEach(form => {
    const button = form.querySelector('button[type="submit"]');
    const label = button.textContent;
    form.addEventListener('submit', event => {
        if (event.defaultPrevented) return;
        if (button.disabled) {
            event.preventDefault();
            return;
        }
        button.disabled = true;
        button.textContent = form.dataset.progress;
    });
    window.addEventListener('pageshow', () => {
        button.disabled = false;
        button.textContent = label;
    });
});

document.querySelectorAll('summary').forEach(row => {
    row.addEventListener('click', event => {
        const selection = window.getSelection();
        if (event.detail && !selection.isCollapsed && row.contains(selection.anchorNode)) {
            event.preventDefault();
        }
    });
});

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const deposit = document.getElementById('initial_deposit');
if (deposit) {
    const message = document.getElementById('deposit-check');
    const checkDeposit = () => {
        const missing = Number(deposit.min) - deposit.valueAsNumber;
        if (!deposit.value) message.textContent = '';
        else if (deposit.valueAsNumber < 0 || deposit.validity.stepMismatch) {
            message.textContent = 'Enter a positive amount with up to two decimal places.';
        } else {
            message.textContent = missing > 0 ? dollars.format(missing) + ' below the minimum.' : 'Meets the minimum deposit.';
        }
    };
    deposit.addEventListener('input', checkDeposit);
    document.querySelectorAll('input[name="account_type"]').forEach(type => type.addEventListener('change', () => {
        deposit.min = type.dataset.min;
        checkDeposit();
        const url = new URL(location.href);
        url.searchParams.set('type', type.value);
        history.replaceState(null, '', url);
    }));
}

const portal = document.querySelector('#investor-portal details');
if (portal) {
    const updatePortal = () => {
        portal.open = location.hash === '#investor-portal';
    };
    updatePortal();
    window.addEventListener('hashchange', updatePortal);
    portal.addEventListener('toggle', () => {
        if (portal.open) history.replaceState(null, '', '#investor-portal');
        else if (location.hash === '#investor-portal') history.replaceState(null, '', location.pathname);
    });
}

const investorTabs = document.getElementById('investor-tabs');
if (investorTabs) {
    const section = location.hash.slice(1);
    const link = [...investorTabs.querySelectorAll('a')].find(tab => tab.search === '?section=' + section);
    if (link) location.replace(link.href);
}

const calculator = document.getElementById('calculator');
if (calculator) {
    const result = calculator.querySelector('output');
    calculator.addEventListener('input', () => result.textContent = '');
    calculator.addEventListener('submit', event => {
        event.preventDefault();
        const { amount, years, rate } = calculator.elements;
        const total = amount.valueAsNumber * (1 + rate.valueAsNumber / 100) ** years.valueAsNumber;
        result.textContent = Number.isFinite(total) ? 'Estimated value ' + dollars.format(total) : 'Enter smaller values.';
    });
}
