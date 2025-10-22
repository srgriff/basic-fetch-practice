
document.addEventListener('DOMContentLoaded', () => {
    
    const API = {
        url: 'https://dan-collins-dev.github.io/dummy-data-fetching-repo/data/users.json'
    };

    
    const DOM = {
        fetchAllBtn: document.getElementById('fetchAllBtn'),
        fetchFilteredBtn: document.getElementById('fetchFilteredBtn'),
        clearBtn: document.getElementById('clearBtn'),
        cardsContainer: document.getElementById('cardsContainer'),
        messageArea: document.getElementById('messageArea')
    };

    
    const Utils = {
        getInitials(firstName, lastName) {
            const first = firstName?.[0] || '';
            const last = lastName?.[0] || '';
            return (first + last).toUpperCase() || '??';
        },

        getFullName(firstName, lastName) {
            return `${firstName || ''} ${lastName || ''}`.trim() || 'Unknown User';
        },

        getTenureBadge(years) {
            if (years === undefined || years === null) {
                return { class: 'tenure-new', text: 'Unknown' };
            }
            
            if (years < 3) {
                return { class: 'tenure-new', text: `${years} years` };
            } else if (years < 10) {
                return { class: 'tenure-experienced', text: `${years} years` };
            } else {
                return { class: 'tenure-veteran', text: `${years} years` };
            }
        },

        showMessage(message, type = 'info') {
            DOM.messageArea.innerHTML = `
                <div class="${type === 'error' ? 'error' : 'loading'}">
                    ${message}
                </div>
            `;
        },

        clearMessage() {
            DOM.messageArea.innerHTML = '';
        }
    };


    const DataService = {
        async fetchUsers() {
            try {
                console.log('Fetching from:', API.url);
                const response = await fetch(API.url);
                
                console.log('Response status:', response.status);
                console.log('Response ok:', response.ok);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                console.log('Data received:', data);
                return data;
            } catch (error) {
                console.error('Detailed error:', error);
                console.error('Error message:', error.message);
                console.error('Error stack:', error.stack);
                throw error;
            }
        },

        filterByTenure(users, maxYears) {
            return users.filter(user => user.yearsEmployed < maxYears);
        }
    };


    const CardRenderer = {
        createUserCard(user) {
            const card = document.createElement('div');
            card.className = 'user-card';
            
            const fullName = Utils.getFullName(user.firstName, user.lastName);
            const initials = Utils.getInitials(user.firstName, user.lastName);
            const email = user.email || 'No email';
            const companyName = user.companyName || 'Unknown Company';
            const years = user.yearsEmployed;
            const tenureBadge = Utils.getTenureBadge(years);
            
            card.innerHTML = `
                <div class="user-header">
                   
                    <div class="user-name-section">
                        <div class="user-name">${fullName}</div>
                        <div class="user-username">ID: ${user.id}</div>
                    </div>
                </div>
                
                <div class="user-details">
                    <div class="detail-row">
                        <div class="detail-icon">📧</div>
                        <div class="detail-content">
                            <div class="detail-label">Email</div>
                            <div class="detail-value">${email}</div>
                        </div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-icon">🏢</div>
                        <div class="detail-content">
                            <div class="detail-label">Company</div>
                            <div class="detail-value">${companyName}</div>
                        </div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-icon">📅</div>
                        <div class="detail-content">
                            <div class="detail-label">Years worked</div>
                            <div class="detail-value">
                                <span class="tenure-badge ${tenureBadge.class}">
                                    ${tenureBadge.text}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            return card;
        },

        renderCards(users) {
            DOM.cardsContainer.innerHTML = '';
            
            if (users.length === 0) {
                DOM.cardsContainer.innerHTML = `
                    <div class="no-results">
                        No users match the current filter criteria.
                    </div>
                `;
                return;
            }
            
            users.forEach(user => {
                const card = this.createUserCard(user);
                DOM.cardsContainer.appendChild(card);
            });
        },

        clearCards() {
            DOM.cardsContainer.innerHTML = '';
        }
    };


    const EventHandlers = {
        async handleFetchAll() {
            try {
                Utils.showMessage('Loading all users...');
                DOM.fetchAllBtn.disabled = true;
                DOM.fetchFilteredBtn.disabled = true;
                
                const users = await DataService.fetchUsers();
                
                Utils.clearMessage();
                CardRenderer.renderCards(users);
                
            } catch (error) {
                console.error('Error in handleFetchAll:', error);
                Utils.showMessage(`Failed to load users: ${error.message}`, 'error');
            } finally {
                DOM.fetchAllBtn.disabled = false;
                DOM.fetchFilteredBtn.disabled = false;
            }
        },

        async handleFetchFiltered() {
            try {
                Utils.showMessage('Loading users with less than 10 years tenure...');
                DOM.fetchAllBtn.disabled = true;
                DOM.fetchFilteredBtn.disabled = true;
                
                const users = await DataService.fetchUsers();
                const filteredUsers = DataService.filterByTenure(users, 10);
                
                Utils.clearMessage();
                CardRenderer.renderCards(filteredUsers);
                
            } catch (error) {
                console.error('Error in handleFetchFiltered:', error);
                Utils.showMessage(`Failed to load users: ${error.message}`, 'error');
            } finally {
                DOM.fetchAllBtn.disabled = false;
                DOM.fetchFilteredBtn.disabled = false;
            }
        },

        handleClear() {
            CardRenderer.clearCards();
            Utils.clearMessage();
        }
    };

   
    function init() {
        console.log('Initializing app...');
        console.log('Buttons found:', DOM.fetchAllBtn, DOM.fetchFilteredBtn, DOM.clearBtn);
        
        DOM.fetchAllBtn.addEventListener('click', EventHandlers.handleFetchAll);
        DOM.fetchFilteredBtn.addEventListener('click', EventHandlers.handleFetchFiltered);
        DOM.clearBtn.addEventListener('click', EventHandlers.handleClear);
        
        console.log('Event listeners attached!');
    }

  
    init();
    
});
