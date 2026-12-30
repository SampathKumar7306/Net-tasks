/* ==========================================================================
   Day 06 - User Management Dashboard
   Vanilla JavaScript only (Fetch API, async/await, DOM manipulation, events).

   Features:
   - Fetches users from https://dummyjson.com/users
   - API pagination  : https://dummyjson.com/users?limit=10&skip=0
   - Full data cache : https://dummyjson.com/users?limit=0 (stats + client-side
                       search / filter / sort across all users)
   - Search by first name / last name, gender, age and department filters
   - Sorting by first name (A-Z, Z-A) and age (ascending, descending)
   - Previous / Next pagination with current page number
   - Loading, error and empty states
   - Bonus: View Details modal, Refresh button, total / gender / department counts
   ========================================================================== */

(() => {
    'use strict';

    /* ----------------------------------------------------------------------
       Constants & state
       ---------------------------------------------------------------------- */
    const API_BASE = 'https://dummyjson.com/users';
    const PAGE_SIZE = 10;
    const SEARCH_DEBOUNCE_MS = 300;
    const TOAST_DURATION_MS = 2600;

    const SORT_LABELS = {
        'name-asc': 'First Name (A-Z)',
        'name-desc': 'First Name (Z-A)',
        'age-asc': 'Age (Ascending)',
        'age-desc': 'Age (Descending)',
    };

    const AGE_LABELS = {
        above30: 'Above 30',
        below30: 'Below 30',
    };

    const GENDER_LABELS = {
        male: 'Male',
        female: 'Female',
    };

    const state = {
        page: 1,
        totalPages: 1,
        totalMatching: 0,
        mode: 'api', // 'api' -> server-side pagination, 'client' -> local pagination
        apiTotal: 0,
        displayedUsers: [],
        allUsers: [],
        allLoaded: false,
        loading: true,
        error: null,
        lastUpdated: null,
        filters: {
            search: '',
            gender: '',
            age: '',
            department: '',
            sort: '',
        },
        requestId: 0,
    };

    const dom = {};
    let searchTimer = null;
    let toastTimer = null;
    let lastFocusedElement = null;

    /* ----------------------------------------------------------------------
       Static SVG icons (trusted strings, only used for icons)
       ---------------------------------------------------------------------- */
    const ICONS = {
        mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><polyline points="3 7 12 13 21 7"></polyline></svg>',
        phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>',
        pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
        building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"></path></svg>',
        user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
        briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>',
        card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>',
    };

    /* ----------------------------------------------------------------------
       Small helpers
       ---------------------------------------------------------------------- */
    function createElement(tagName, className = '', text = '') {
        const element = document.createElement(tagName);
        if (className) {
            element.className = className;
        }
        if (text !== '' && text !== null && text !== undefined) {
            element.textContent = String(text);
        }
        return element;
    }

    function createIcon(name) {
        const span = createElement('span', 'meta-icon');
        span.innerHTML = ICONS[name] || '';
        return span;
    }

    function formatNumber(value) {
        const number = Number(value);
        return Number.isFinite(number) ? number.toLocaleString('en-US') : '0';
    }

    function capitalize(value) {
        const text = String(value ?? '').trim();
        return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
    }

    function userFullName(user) {
        const name = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();
        return name || 'Unknown User';
    }

    function getInitials(user) {
        const first = String(user?.firstName ?? '').trim().charAt(0);
        const last = String(user?.lastName ?? '').trim().charAt(0);
        return `${first}${last}`.toUpperCase() || '?';
    }

    function formatAddress(address) {
        if (!address || typeof address !== 'object') {
            return 'Not available';
        }
        const line1 = [address.address, address.city].filter(Boolean).join(', ');
        const line2 = [address.state, address.postalCode].filter(Boolean).join(' ');
        const line3 = address.country || '';
        const full = [line1, line2, line3].filter(Boolean).join(', ');
        return full || 'Not available';
    }

    function formatCompanyAddress(address) {
        if (!address || typeof address !== 'object') {
            return 'Not available';
        }
        const line1 = [address.address, address.city].filter(Boolean).join(', ');
        const line2 = [address.state, address.postalCode].filter(Boolean).join(' ');
        const full = [line1, line2, address.country].filter(Boolean).join(', ');
        return full || 'Not available';
    }

    function formatLastUpdated(date) {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
            return 'Not loaded yet';
        }
        const formatted = date.toLocaleString('en-US', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
        return `Updated: ${formatted}`;
    }

    function showToast(message) {
        dom.toast.textContent = message;
        dom.toast.classList.add('show');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            dom.toast.classList.remove('show');
        }, TOAST_DURATION_MS);
    }

    /* ----------------------------------------------------------------------
       API layer
       ---------------------------------------------------------------------- */
    async function fetchUsers(query) {
        let response;

        try {
            response = await fetch(`${API_BASE}${query}`);
        } catch (networkError) {
            throw new Error(
                'Could not connect to the DummyJSON API. Please check your internet connection and try again.'
            );
        }

        if (!response.ok) {
            throw new Error(
                `The API responded with status ${response.status} (${response.statusText || 'Request failed'}). Please try again later.`
            );
        }

        let data;
        try {
            data = await response.json();
        } catch (parseError) {
            throw new Error('The API returned an invalid JSON response.');
        }

        if (!data || !Array.isArray(data.users)) {
            throw new Error('Unexpected API response: the users list is missing.');
        }

        return data;
    }

    /**
     * Loads the complete user list once and caches it in state.allUsers.
     * The full list is used for statistics, filter options and client-side
     * search/filter/sort so those features work across every user, not just
     * the 10 users of the current server page.
     */
    async function loadAllUsers(force = false) {
        if (state.allLoaded && !force) {
            return state.allUsers;
        }

        const data = await fetchUsers('?limit=0');
        state.allUsers = data.users;
        state.apiTotal = typeof data.total === 'number' ? data.total : data.users.length;
        state.allLoaded = true;

        populateDepartmentOptions();
        return state.allUsers;
    }

    /* ----------------------------------------------------------------------
       Filtering / sorting (client-side over the full cached list)
       ---------------------------------------------------------------------- */
    function hasActiveQuery() {
        const { search, gender, age, department, sort } = state.filters;
        return search.trim() !== '' || gender !== '' || age !== '' || department !== '' || sort !== '';
    }

    function getFilteredUsers() {
        const { search, gender, age, department, sort } = state.filters;
        const term = search.trim().toLowerCase();

        const filtered = state.allUsers.filter((user) => {
            // Search by first name OR last name (also allows "first last" full name)
            if (term) {
                const firstName = String(user.firstName ?? '').toLowerCase();
                const lastName = String(user.lastName ?? '').toLowerCase();
                const fullName = `${firstName} ${lastName}`.trim();
                const matchesName =
                    firstName.includes(term) || lastName.includes(term) || fullName.includes(term);
                if (!matchesName) {
                    return false;
                }
            }

            // Gender filter
            if (gender && String(user.gender ?? '').toLowerCase() !== gender) {
                return false;
            }

            // Age filter
            if (age === 'above30' && !(Number(user.age) > 30)) {
                return false;
            }
            if (age === 'below30' && !(Number(user.age) < 30)) {
                return false;
            }

            // Company department filter
            if (department && user.company?.department !== department) {
                return false;
            }

            return true;
        });

        if (!sort) {
            return filtered;
        }

        const byFirstName = (a, b) => {
            const first = String(a.firstName ?? '').localeCompare(String(b.firstName ?? ''), 'en', {
                sensitivity: 'base',
            });
            if (first !== 0) {
                return first;
            }
            return String(a.lastName ?? '').localeCompare(String(b.lastName ?? ''), 'en', {
                sensitivity: 'base',
            });
        };

        switch (sort) {
            case 'name-asc':
                return [...filtered].sort(byFirstName);
            case 'name-desc':
                return [...filtered].sort((a, b) => byFirstName(b, a));
            case 'age-asc':
                return [...filtered].sort((a, b) => Number(a.age) - Number(b.age) || byFirstName(a, b));
            case 'age-desc':
                return [...filtered].sort((a, b) => Number(b.age) - Number(a.age) || byFirstName(a, b));
            default:
                return filtered;
        }
    }

    function populateDepartmentOptions() {
        const departments = [...new Set(state.allUsers.map((user) => user.company?.department).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b));

        const select = dom.departmentFilter;
        select.replaceChildren();

        const allOption = document.createElement('option');
        allOption.value = '';
        allOption.textContent = 'All Departments';
        select.appendChild(allOption);

        departments.forEach((department) => {
            const option = document.createElement('option');
            option.value = department;
            option.textContent = department;
            select.appendChild(option);
        });

        if (state.filters.department && departments.includes(state.filters.department)) {
            select.value = state.filters.department;
        } else {
            state.filters.department = '';
            select.value = '';
        }
    }

    /* ----------------------------------------------------------------------
       Main data loader
       ---------------------------------------------------------------------- */
    async function loadDashboard({ forceRefresh = false, showSpinner = true } = {}) {
        const requestId = ++state.requestId;

        if (forceRefresh) {
            state.allLoaded = false;
        }

        if (showSpinner) {
            state.loading = true;
            state.error = null;
            render();
        }

        try {
            // 1. Complete list (cached) -> statistics + search/filter/sort source
            const allUsers = await loadAllUsers(forceRefresh);
            if (requestId !== state.requestId) {
                return;
            }

            if (hasActiveQuery()) {
                // 2a. Search / filter / sort active -> client-side filtering,
                //     paginated locally 10 users per page.
                state.mode = 'client';
                const filtered = getFilteredUsers();
                state.totalMatching = filtered.length;
                state.totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
                state.page = Math.min(Math.max(1, state.page), state.totalPages);
                const start = (state.page - 1) * PAGE_SIZE;
                state.displayedUsers = filtered.slice(start, start + PAGE_SIZE);
            } else {
                // 2b. Default browsing -> API pagination parameters
                //     https://dummyjson.com/users?limit=10&skip=0
                state.mode = 'api';
                state.totalPages = Math.max(1, Math.ceil(state.apiTotal / PAGE_SIZE));
                state.page = Math.min(Math.max(1, state.page), state.totalPages);
                const skip = (state.page - 1) * PAGE_SIZE;
                const data = await fetchUsers(`?limit=${PAGE_SIZE}&skip=${skip}`);
                if (requestId !== state.requestId) {
                    return;
                }

                if (typeof data.total === 'number') {
                    state.apiTotal = data.total;
                }
                state.totalPages = Math.max(1, Math.ceil(state.apiTotal / PAGE_SIZE));
                state.totalMatching = state.apiTotal;
                state.displayedUsers = data.users;
            }

            state.error = null;
            state.lastUpdated = new Date();
        } catch (error) {
            if (requestId !== state.requestId) {
                return;
            }
            state.error = error instanceof Error ? error.message : 'An unexpected error occurred while loading users.';
            state.displayedUsers = [];
            state.totalMatching = 0;
            state.totalPages = 1;
        } finally {
            if (requestId === state.requestId) {
                state.loading = false;
                render();
            }
        }
    }

    /* ----------------------------------------------------------------------
       Rendering: statistics & department breakdown
       ---------------------------------------------------------------------- */
    function renderStats() {
        if (!state.allLoaded || state.allUsers.length === 0) {
            dom.totalUsersCount.textContent = '--';
            dom.maleUsersCount.textContent = '--';
            dom.femaleUsersCount.textContent = '--';
            dom.departmentCount.textContent = '--';
            dom.malePercent.textContent = '-- of total';
            dom.femalePercent.textContent = '-- of total';
            return;
        }

        const total = state.allUsers.length;
        const male = state.allUsers.filter((user) => String(user.gender ?? '').toLowerCase() === 'male').length;
        const female = state.allUsers.filter((user) => String(user.gender ?? '').toLowerCase() === 'female').length;
        const departments = new Set(
            state.allUsers.map((user) => user.company?.department).filter(Boolean)
        );

        dom.totalUsersCount.textContent = formatNumber(total);
        dom.maleUsersCount.textContent = formatNumber(male);
        dom.femaleUsersCount.textContent = formatNumber(female);
        dom.departmentCount.textContent = formatNumber(departments.size);
        dom.malePercent.textContent = `${((male / total) * 100).toFixed(1)}% of total`;
        dom.femalePercent.textContent = `${((female / total) * 100).toFixed(1)}% of total`;
    }

    function renderDepartmentBreakdown() {
        dom.departmentBreakdown.replaceChildren();

        if (!state.allLoaded || state.allUsers.length === 0) {
            dom.departmentBreakdown.appendChild(
                createElement(
                    'p',
                    'muted-text',
                    'Department statistics will appear after users are loaded.'
                )
            );
            return;
        }

        const counts = new Map();
        state.allUsers.forEach((user) => {
            const department = user.company?.department || 'Unassigned';
            counts.set(department, (counts.get(department) || 0) + 1);
        });

        const entries = [...counts.entries()].sort(
            (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
        );
        const total = state.allUsers.length;
        const maxCount = Math.max(...entries.map(([, count]) => count), 1);

        const fragment = document.createDocumentFragment();

        entries.forEach(([department, count]) => {
            const item = createElement('div', 'department-item');

            const top = createElement('div', 'department-item-top');
            const name = createElement('span', 'department-name', department);
            const countBadge = createElement('span', 'department-count', formatNumber(count));
            countBadge.title = `${formatNumber(count)} users in ${department}`;
            top.append(name, countBadge);

            const bar = createElement('div', 'department-bar');
            bar.setAttribute('role', 'presentation');
            const fill = createElement('span', 'department-bar-fill');
            fill.style.width = `${Math.max(6, Math.round((count / maxCount) * 100))}%`;
            bar.appendChild(fill);

            const share = createElement(
                'p',
                'department-share',
                `${((count / total) * 100).toFixed(1)}% of all users`
            );

            item.append(top, bar, share);
            fragment.appendChild(item);
        });

        dom.departmentBreakdown.appendChild(fragment);
    }

    /* ----------------------------------------------------------------------
       Rendering: avatar, user card
       ---------------------------------------------------------------------- */
    function createAvatar(user, imageClass, fallbackClass) {
        const fullName = userFullName(user);

        const createFallback = () => {
            const fallback = createElement('div', fallbackClass, getInitials(user));
            fallback.setAttribute('role', 'img');
            fallback.setAttribute('aria-label', `Profile photo of ${fullName}`);
            return fallback;
        };

        if (!user.image) {
            return createFallback();
        }

        const img = document.createElement('img');
        img.className = imageClass;
        img.src = user.image;
        img.alt = `Profile photo of ${fullName}`;
        img.loading = 'lazy';
        img.width = 64;
        img.height = 64;
        img.addEventListener(
            'error',
            () => {
                img.replaceWith(createFallback());
            },
            { once: true }
        );

        return img;
    }

    function createMetaItem(iconName, text) {
        const item = document.createElement('li');
        item.appendChild(createIcon(iconName));
        item.appendChild(createElement('span', 'meta-text', text || 'Not available'));
        return item;
    }

    function createUserCard(user, index) {
        const fullName = userFullName(user);
        const gender = String(user.gender ?? '').toLowerCase();
        const genderText = GENDER_LABELS[gender] || capitalize(gender) || 'Unknown';
        const genderClass = gender === 'female' ? 'badge-female' : 'badge-male';

        const card = createElement('article', 'user-card');
        card.dataset.userId = String(user.id);
        card.style.animationDelay = `${Math.min(index * 35, 280)}ms`;

        // ----- Head: avatar + id + name + badges -----
        const head = createElement('div', 'user-card-head');

        const avatarWrap = createElement('div', 'avatar-wrap');
        avatarWrap.appendChild(createAvatar(user, 'user-avatar', 'avatar-fallback'));

        const identity = createElement('div', 'user-identity');
        identity.appendChild(
            createElement('span', 'user-id', `#${String(user.id).padStart(2, '0')}`)
        );

        const name = createElement('h3', 'user-name', fullName);
        name.title = fullName;
        identity.appendChild(name);

        const badges = createElement('div', 'user-badges');
        badges.appendChild(createElement('span', `badge ${genderClass}`, genderText));
        badges.appendChild(createElement('span', 'badge badge-age', `${user.age ?? '--'} yrs`));
        identity.appendChild(badges);

        head.append(avatarWrap, identity);

        // ----- Meta: email, phone, address, company -----
        const meta = createElement('ul', 'user-meta');
        meta.appendChild(createMetaItem('mail', user.email));
        meta.appendChild(createMetaItem('phone', user.phone));
        meta.appendChild(createMetaItem('pin', formatAddress(user.address)));

        const companyItem = document.createElement('li');
        companyItem.appendChild(createIcon('building'));
        const companyText = createElement('span', 'meta-text');
        companyText.appendChild(
            createElement('strong', '', user.company?.name || 'Company not available')
        );
        companyText.appendChild(
            createElement(
                'span',
                'meta-sub',
                [user.company?.department, user.company?.title].filter(Boolean).join(' | ') ||
                    'Department not available'
            )
        );
        companyItem.appendChild(companyText);
        meta.appendChild(companyItem);

        // ----- Footer: department tag + View Details -----
        const footer = createElement('div', 'user-card-footer');
        const deptTag = createElement(
            'span',
            'dept-tag',
            user.company?.department || 'No Department'
        );
        deptTag.title = user.company?.department || 'No Department';

        const viewButton = createElement('button', 'btn btn-view', 'View Details');
        viewButton.type = 'button';
        viewButton.dataset.viewUser = String(user.id);
        viewButton.setAttribute('aria-label', `View complete details of ${fullName}`);

        footer.append(deptTag, viewButton);
        card.append(head, meta, footer);

        return card;
    }

    /* ----------------------------------------------------------------------
       Rendering: results, summary, pagination, filters, error, loading
       ---------------------------------------------------------------------- */
    function renderResultsArea() {
        dom.usersContainer.replaceChildren();

        if (state.loading) {
            dom.loadingState.hidden = false;
            dom.usersContainer.hidden = true;
            dom.emptyState.hidden = true;
            dom.pagination.hidden = true;
            return;
        }

        dom.loadingState.hidden = true;

        if (state.error) {
            dom.usersContainer.hidden = true;
            dom.emptyState.hidden = true;
            dom.pagination.hidden = true;
            return;
        }

        const users = state.displayedUsers;

        if (users.length === 0) {
            dom.usersContainer.hidden = true;
            dom.emptyState.hidden = false;
            dom.emptyMessage.textContent = hasActiveQuery()
                ? 'No users match your current search and filter criteria. Try a different name or clear the filters.'
                : 'No users are available right now. Please try refreshing the data.';
            dom.emptyClearBtn.hidden = !hasActiveQuery();
            dom.pagination.hidden = true;
            return;
        }

        dom.emptyState.hidden = true;
        dom.usersContainer.hidden = false;
        dom.pagination.hidden = false;

        const fragment = document.createDocumentFragment();
        users.forEach((user, index) => {
            fragment.appendChild(createUserCard(user, index));
        });
        dom.usersContainer.appendChild(fragment);
    }

    function renderPagination() {
        const visible = !state.loading && !state.error && state.displayedUsers.length > 0;
        dom.pagination.hidden = !visible;

        if (!visible) {
            return;
        }

        const start = (state.page - 1) * PAGE_SIZE + 1;
        const end = start + state.displayedUsers.length - 1;

        dom.pageInfo.textContent = `Page ${state.page} of ${state.totalPages}`;
        dom.pageRange.textContent = `Showing ${formatNumber(start)}-${formatNumber(end)} of ${formatNumber(
            state.totalMatching
        )} users`;
        dom.prevBtn.disabled = state.page <= 1;
        dom.nextBtn.disabled = state.page >= state.totalPages;
    }

    function renderSummary() {
        if (state.loading) {
            dom.resultsSummary.textContent = 'Loading users...';
            return;
        }

        if (state.error) {
            dom.resultsSummary.textContent = 'Unable to load users from the API.';
            return;
        }

        if (state.totalMatching === 0) {
            dom.resultsSummary.textContent = hasActiveQuery()
                ? 'No users match the current search and filter criteria.'
                : 'No users available.';
            return;
        }

        const start = (state.page - 1) * PAGE_SIZE + 1;
        const end = start + state.displayedUsers.length - 1;
        const noun = state.totalMatching === 1 ? 'user' : 'users';
        const qualifier = hasActiveQuery() ? 'matching ' : '';

        dom.resultsSummary.textContent = `Showing ${formatNumber(start)}-${formatNumber(end)} of ${formatNumber(
            state.totalMatching
        )} ${qualifier}${noun}`;
    }

    function renderActiveFilters() {
        dom.activeFilters.replaceChildren();

        const { search, gender, age, department, sort } = state.filters;
        const chips = [];

        if (search.trim() !== '') {
            chips.push({ key: 'search', label: 'Search', value: `"${search.trim()}"` });
        }
        if (gender) {
            chips.push({ key: 'gender', label: 'Gender', value: GENDER_LABELS[gender] || gender });
        }
        if (age) {
            chips.push({ key: 'age', label: 'Age', value: AGE_LABELS[age] || age });
        }
        if (department) {
            chips.push({ key: 'department', label: 'Department', value: department });
        }
        if (sort) {
            chips.push({ key: 'sort', label: 'Sort', value: SORT_LABELS[sort] || sort });
        }

        chips.forEach((chip) => {
            const chipElement = createElement(
                'span',
                `filter-chip${chip.key === 'sort' ? ' chip-sort' : ''}`
            );
            chipElement.appendChild(createElement('span', 'filter-chip-label', chip.label));
            chipElement.appendChild(document.createTextNode(chip.value));

            const removeButton = createElement('button', 'filter-chip-remove', '\u00d7');
            removeButton.type = 'button';
            removeButton.dataset.clearFilter = chip.key;
            removeButton.setAttribute('aria-label', `Remove ${chip.label} filter`);
            chipElement.appendChild(removeButton);

            dom.activeFilters.appendChild(chipElement);
        });
    }

    function renderError() {
        if (state.error) {
            dom.errorMessage.textContent = state.error;
            dom.errorBanner.hidden = false;
        } else {
            dom.errorBanner.hidden = true;
        }
    }

    function syncControls() {
        const { search, gender, age, department, sort } = state.filters;

        if (dom.searchInput.value !== search) {
            dom.searchInput.value = search;
        }
        dom.genderFilter.value = gender;
        dom.ageFilter.value = age;
        dom.departmentFilter.value = department;
        dom.sortSelect.value = sort;

        dom.clearSearchBtn.hidden = search.length === 0;
        dom.clearFiltersBtn.disabled = !hasActiveQuery();
    }

    function render() {
        dom.refreshBtn.disabled = state.loading;
        dom.refreshBtn.classList.toggle('is-loading', state.loading);
        dom.lastUpdated.textContent = formatLastUpdated(state.lastUpdated);

        renderStats();
        renderDepartmentBreakdown();
        renderError();
        syncControls();
        renderActiveFilters();
        renderResultsArea();
        renderPagination();
        renderSummary();
    }

    /* ----------------------------------------------------------------------
       User details modal
       ---------------------------------------------------------------------- */
    function getUserById(id) {
        const userId = Number(id);
        return (
            state.displayedUsers.find((user) => Number(user.id) === userId) ||
            state.allUsers.find((user) => Number(user.id) === userId) ||
            null
        );
    }

    function createDetailSection(title, iconName, items) {
        const section = createElement('section', 'detail-section');

        const heading = createElement('h3', 'detail-section-title');
        const iconWrap = document.createElement('span');
        iconWrap.innerHTML = ICONS[iconName] || '';
        heading.append(iconWrap, document.createTextNode(title));
        section.appendChild(heading);

        const grid = createElement('div', 'detail-grid');

        items.forEach((item) => {
            if (item.value === null || item.value === undefined || item.value === '') {
                return;
            }

            const wrapper = createElement(
                'div',
                `detail-item${item.wide ? ' detail-item-wide' : ''}`
            );
            wrapper.appendChild(createElement('span', 'detail-label', item.label));

            const valueElement = createElement('span', 'detail-value');
            if (item.href) {
                const link = createElement('a', '', item.value);
                link.href = item.href;
                valueElement.appendChild(link);
            } else {
                valueElement.textContent = String(item.value);
            }
            wrapper.appendChild(valueElement);

            grid.appendChild(wrapper);
        });

        section.appendChild(grid);
        return section;
    }

    function openUserModal(user) {
        lastFocusedElement = document.activeElement;

        const fullName = userFullName(user);
        const gender = String(user.gender ?? '').toLowerCase();
        const genderText = GENDER_LABELS[gender] || capitalize(gender) || 'Unknown';
        const address = user.address || {};
        const company = user.company || {};
        const companyAddress = company.address || {};
        const bank = user.bank || {};
        const crypto = user.crypto || {};
        const hair = user.hair || {};

        // ----- Header -----
        dom.modalHeader.replaceChildren();

        const avatarWrap = createElement('div', 'modal-avatar-wrap');
        avatarWrap.appendChild(createAvatar(user, 'modal-avatar', 'modal-avatar-fallback'));

        const identity = createElement('div', 'modal-identity');
        identity.appendChild(createElement('span', 'modal-id', `User ID #${user.id}`));

        const nameHeading = createElement('h2', 'modal-name', fullName);
        nameHeading.id = 'modalUserName';
        identity.appendChild(nameHeading);

        const badges = createElement('div', 'modal-badges');
        badges.appendChild(createElement('span', 'modal-badge', genderText));
        badges.appendChild(createElement('span', 'modal-badge', `${user.age ?? '--'} years old`));
        if (company.department) {
            badges.appendChild(createElement('span', 'modal-badge badge-dept', company.department));
        }
        identity.appendChild(badges);

        const closeButton = createElement('button', 'modal-close', '\u00d7');
        closeButton.type = 'button';
        closeButton.setAttribute('aria-label', 'Close user details');
        closeButton.addEventListener('click', closeUserModal);

        dom.modalHeader.append(avatarWrap, identity, closeButton);

        // ----- Body -----
        dom.modalBody.replaceChildren();

        dom.modalBody.appendChild(
            createDetailSection('Personal Information', 'user', [
                { label: 'Full Name', value: fullName },
                { label: 'Username', value: user.username ? `@${user.username}` : '' },
                { label: 'Date of Birth', value: user.birthDate },
                { label: 'Age', value: `${user.age} years` },
                { label: 'Gender', value: genderText },
                { label: 'Blood Group', value: user.bloodGroup },
                { label: 'Height', value: user.height ? `${user.height} cm` : '' },
                { label: 'Weight', value: user.weight ? `${user.weight} kg` : '' },
                { label: 'Eye Color', value: user.eyeColor },
                {
                    label: 'Hair',
                    value: [hair.color, hair.type].filter(Boolean).join(' | '),
                },
                { label: 'University', value: user.university, wide: true },
            ])
        );

        dom.modalBody.appendChild(
            createDetailSection('Contact Information', 'phone', [
                { label: 'Email Address', value: user.email },
                { label: 'Phone Number', value: user.phone },
                { label: 'Full Address', value: formatAddress(address), wide: true },
                { label: 'City', value: address.city },
                { label: 'State', value: [address.state, address.stateCode ? `(${address.stateCode})` : ''].filter(Boolean).join(' ') },
                { label: 'Postal Code', value: address.postalCode },
                { label: 'Country', value: address.country },
                { label: 'IP Address', value: user.ip },
                { label: 'MAC Address', value: user.macAddress, wide: true },
            ])
        );

        dom.modalBody.appendChild(
            createDetailSection('Company Information', 'building', [
                { label: 'Company Name', value: company.name },
                { label: 'Department', value: company.department },
                { label: 'Job Title', value: company.title },
                { label: 'Employee Role', value: capitalize(user.role) },
                { label: 'Company Address', value: formatCompanyAddress(companyAddress), wide: true },
                { label: 'EIN', value: user.ein },
            ])
        );

        dom.modalBody.appendChild(
            createDetailSection('Account & Financial Details', 'card', [
                { label: 'Card Type', value: bank.cardType },
                { label: 'Card Expiry', value: bank.cardExpire },
                { label: 'Currency', value: bank.currency },
                { label: 'IBAN', value: bank.iban, wide: true },
                { label: 'Crypto Coin', value: crypto.coin },
                { label: 'Crypto Network', value: crypto.network },
                { label: 'Wallet Address', value: crypto.wallet, wide: true },
            ])
        );

        dom.modal.removeAttribute('hidden');
        document.body.classList.add('modal-open');
        closeButton.focus();
    }

    function closeUserModal() {
        if (dom.modal.hidden) {
            return;
        }
        dom.modal.hidden = true;
        document.body.classList.remove('modal-open');

        if (lastFocusedElement && document.contains(lastFocusedElement)) {
            lastFocusedElement.focus();
        }
        lastFocusedElement = null;
    }

    /* ----------------------------------------------------------------------
       Action handlers
       ---------------------------------------------------------------------- */
    function reloadForFilters({ spinner = false } = {}) {
        state.page = 1;
        loadDashboard({ showSpinner: spinner });
    }

    function handleSearchInput() {
        state.filters.search = dom.searchInput.value;
        dom.clearSearchBtn.hidden = state.filters.search.length === 0;
        dom.clearFiltersBtn.disabled = !hasActiveQuery();
        state.page = 1;

        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(() => {
            loadDashboard({ showSpinner: false });
        }, SEARCH_DEBOUNCE_MS);
    }

    function handleClearSearch() {
        window.clearTimeout(searchTimer);
        state.filters.search = '';
        dom.searchInput.value = '';
        dom.clearSearchBtn.hidden = true;
        state.page = 1;
        const willFetchFromApi = !hasActiveQuery();
        loadDashboard({ showSpinner: willFetchFromApi });
        dom.searchInput.focus();
    }

    function handleFilterChange() {
        window.clearTimeout(searchTimer);
        state.filters.gender = dom.genderFilter.value;
        state.filters.age = dom.ageFilter.value;
        state.filters.department = dom.departmentFilter.value;
        state.filters.sort = dom.sortSelect.value;
        reloadForFilters({ spinner: false });
    }

    function clearAllFilters() {
        window.clearTimeout(searchTimer);
        state.filters = { search: '', gender: '', age: '', department: '', sort: '' };
        state.page = 1;
        syncControls();
        loadDashboard({ showSpinner: true });
    }

    function handleActiveFilterClick(event) {
        const button = event.target.closest('[data-clear-filter]');
        if (!button) {
            return;
        }

        const key = button.dataset.clearFilter;
        if (!(key in state.filters)) {
            return;
        }

        window.clearTimeout(searchTimer);
        state.filters[key] = '';
        state.page = 1;
        syncControls();
        const willFetchFromApi = !hasActiveQuery();
        loadDashboard({ showSpinner: willFetchFromApi });
    }

    function handleRefresh() {
        if (state.loading) {
            return;
        }
        state.page = 1;
        loadDashboard({ forceRefresh: true, showSpinner: true }).then(() => {
            if (!state.error) {
                showToast('Latest user data refreshed successfully.');
            }
        });
    }

    async function goToPage(targetPage) {
        if (state.loading) {
            return;
        }
        const nextPage = Math.min(Math.max(1, targetPage), state.totalPages);
        if (nextPage === state.page) {
            return;
        }

        state.page = nextPage;
        const needsServerFetch = state.mode === 'api';
        await loadDashboard({ showSpinner: needsServerFetch });

        const resultsHead = document.querySelector('.results-head');
        if (resultsHead && typeof resultsHead.scrollIntoView === 'function') {
            resultsHead.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function handleUsersClick(event) {
        const button = event.target.closest('[data-view-user]');
        if (!button) {
            return;
        }
        const user = getUserById(button.dataset.viewUser);
        if (user) {
            openUserModal(user);
        }
    }

    /* ----------------------------------------------------------------------
       Event wiring & initialisation
       ---------------------------------------------------------------------- */
    function cacheDom() {
        const ids = [
            'lastUpdated',
            'refreshBtn',
            'totalUsersCount',
            'maleUsersCount',
            'malePercent',
            'femaleUsersCount',
            'femalePercent',
            'departmentCount',
            'departmentBreakdown',
            'searchInput',
            'clearSearchBtn',
            'genderFilter',
            'ageFilter',
            'departmentFilter',
            'sortSelect',
            'clearFiltersBtn',
            'resultsSummary',
            'activeFilters',
            'errorBanner',
            'errorMessage',
            'retryBtn',
            'loadingState',
            'usersContainer',
            'emptyState',
            'emptyMessage',
            'emptyClearBtn',
            'pagination',
            'prevBtn',
            'pageInfo',
            'pageRange',
            'nextBtn',
            'userModal',
            'modalHeader',
            'modalBody',
            'toast',
        ];

        ids.forEach((id) => {
            dom[id] = document.getElementById(id);
        });
    }

    function bindEvents() {
        dom.refreshBtn.addEventListener('click', handleRefresh);
        dom.retryBtn.addEventListener('click', () => loadDashboard({ showSpinner: true }));

        dom.searchInput.addEventListener('input', handleSearchInput);
        dom.clearSearchBtn.addEventListener('click', handleClearSearch);

        dom.genderFilter.addEventListener('change', handleFilterChange);
        dom.ageFilter.addEventListener('change', handleFilterChange);
        dom.departmentFilter.addEventListener('change', handleFilterChange);
        dom.sortSelect.addEventListener('change', handleFilterChange);

        dom.clearFiltersBtn.addEventListener('click', clearAllFilters);
        dom.emptyClearBtn.addEventListener('click', clearAllFilters);
        dom.activeFilters.addEventListener('click', handleActiveFilterClick);

        dom.prevBtn.addEventListener('click', () => goToPage(state.page - 1));
        dom.nextBtn.addEventListener('click', () => goToPage(state.page + 1));

        dom.usersContainer.addEventListener('click', handleUsersClick);

        // Modal close: backdrop, footer button, Escape key
        dom.userModal.addEventListener('click', (event) => {
            if (event.target.closest('[data-close-modal]')) {
                closeUserModal();
            }
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !dom.userModal.hidden) {
                closeUserModal();
            }
        });
    }

    function init() {
        cacheDom();
        bindEvents();
        syncControls();
        render();
        loadDashboard({ showSpinner: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
