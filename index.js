import "https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/js/bootstrap.bundle.min.js";
        // Initialize default users
        if (!localStorage.getItem('user_admin@gym.com')) {
            localStorage.setItem('user_admin@gym.com', JSON.stringify({
                name: 'Admin', email: 'admin@gym.com', password: 'admin123', role: 'admin'
            }));
        }
        if (!localStorage.getItem('user_member@gym.com')) {
            localStorage.setItem('user_member@gym.com', JSON.stringify({
                name: 'John Doe', email: 'member@gym.com', password: 'member123', role: 'member', phone: '9876543210', age: 25
            }));
        }

        let user = null;
        let data = {
            members: JSON.parse(localStorage.getItem('gym_members') || '[]'),
            bills: JSON.parse(localStorage.getItem('gym_bills') || '[]'),
            packages: JSON.parse(localStorage.getItem('gym_packages') || '[]'),
            supplements: JSON.parse(localStorage.getItem('gym_supplements') || '[]'),
            diets: JSON.parse(localStorage.getItem('gym_diets') || '[]')
        };

        function log(action, info) {
            console.log(`[${new Date().toISOString()}] ${action}:`, info);
        }

        function alert(msg, type = 'success') {
            const div = document.createElement('div');
            div.className = `alert alert-${type} alert-dismissible fade show`;
            div.innerHTML = `${msg}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
            document.getElementById('alertContainer').appendChild(div);
            setTimeout(() => div.remove(), 4000);
        }

        function goTo(page) {
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            document.getElementById(page).classList.add('active');
            log('Navigate', page);
        }

        function register() {
            const u = {
                name: document.getElementById('regName').value,
                email: document.getElementById('regEmail').value,
                password: document.getElementById('regPass').value,
                phone: document.getElementById('regPhone').value,
                age: document.getElementById('regAge').value,
                role: 'member',
                status: 'active',
                joinDate: new Date().toISOString().split('T')[0]
            };

            if (!u.name || !u.email || !u.password) {
                alert('Fill all fields', 'danger');
                return;
            }

            localStorage.setItem(`user_${u.email}`, JSON.stringify(u));
            data.members.push(u);
            localStorage.setItem('gym_members', JSON.stringify(data.members));
            
            log('Register', u.email);
            alert('Registered! Please login.');
            goTo('login');
        }

        function login() {
            const email = document.getElementById('loginEmail').value;
            const pass = document.getElementById('loginPass').value;

            if (!email || !pass) {
                alert('Fill all fields', 'danger');
                return;
            }

            const usr = localStorage.getItem(`user_${email}`);
            if (!usr) {
                alert('User not found', 'danger');
                return;
            }

            const u = JSON.parse(usr);
            if (u.password !== pass) {
                alert('Wrong password', 'danger');
                return;
            }

            user = u;
            log('Login', { email: u.email, role: u.role });
            alert(`Welcome ${u.name}!`);

            if (u.role === 'admin') {
                goTo('admin');
                loadAdmin();
            } else {
                document.getElementById('memberName').textContent = u.name;
                goTo('member');
                loadMember();
            }
        }

        function logout() {
            log('Logout', user.email);
            user = null;
            goTo('login');
            alert('Logged out');
        }

        function showAdminTab(tab) {
            document.querySelectorAll('.admin-tab').forEach(t => t.classList.add('d-none'));
            document.getElementById(tab + 'Tab').classList.remove('d-none');
            document.querySelectorAll('#admin .nav-link').forEach(l => l.classList.remove('active'));
            event.target.classList.add('active');
        }

        function showMemberTab(tab) {
            document.querySelectorAll('.member-tab').forEach(t => t.classList.add('d-none'));
            document.getElementById(tab + 'Tab').classList.remove('d-none');
            document.querySelectorAll('#member .nav-link').forEach(l => l.classList.remove('active'));
            event.target.classList.add('active');
        }

        function loadAdmin() {
            updateStats();
            renderMembers();
            renderBills();
            renderPackages();
            renderSupplements();
            renderDiets();
        }

        function loadMember() {
            renderMemberReceipts();
            renderMemberNotifications();
            renderMemberSupplements();
            renderMemberDiet();
        }

        function updateStats() {
            const active = data.members.filter(m => m.status === 'active').length;
            const revenue = data.bills.reduce((sum, b) => sum + parseFloat(b.amount || 0), 0);

            document.getElementById('sTotalMembers').textContent = data.members.length;
            document.getElementById('sActiveMembers').textContent = active;
            document.getElementById('sTotalBills').textContent = data.bills.length;
            document.getElementById('sRevenue').textContent = `₹${revenue}`;
        }

        function renderMembers() {
            const html = data.members.length ? data.members.map(m => `
                <div class="item-card">
                    <div class="d-flex justify-content-between">
                        <div>
                            <h5>${m.name}</h5>
                            <p class="mb-1"><i class="fas fa-envelope"></i> ${m.email}</p>
                            <p class="mb-1"><i class="fas fa-phone"></i> ${m.phone || 'N/A'}</p>
                            <span class="badge-${m.status}">${m.status || 'active'}</span>
                        </div>
                        <div>
                            <button class="btn btn-sm btn-danger" onclick="deleteMember('${m.email}')">Delete</button>
                        </div>
                    </div>
                </div>
            `).join('') : '<p>No members yet</p>';
            document.getElementById('membersList').innerHTML = html;
        }

        function showAddMember() {
            const name = prompt('Member Name:');
            const email = prompt('Email:');
            const phone = prompt('Phone:');
            
            if (name && email) {
                const m = { name, email, phone, status: 'active', joinDate: new Date().toISOString().split('T')[0] };
                data.members.push(m);
                localStorage.setItem('gym_members', JSON.stringify(data.members));
                alert('Member added!');
                renderMembers();
                updateStats();
            }
        }

        function deleteMember(email) {
            if (confirm('Delete member?')) {
                data.members = data.members.filter(m => m.email !== email);
                localStorage.setItem('gym_members', JSON.stringify(data.members));
                alert('Deleted');
                renderMembers();
                updateStats();
            }
        }

        function renderBills() {
            const html = data.bills.length ? data.bills.map(b => `
                <div class="item-card">
                    <h5>Bill #${b.id}</h5>
                    <p><strong>Member:</strong> ${b.memberEmail}</p>
                    <p><strong>Amount:</strong> ₹${b.amount}</p>
                    <p><strong>Date:</strong> ${b.date}</p>
                    <span class="badge-${b.status}">${b.status}</span>
                </div>
            `).join('') : '<p>No bills yet</p>';
            document.getElementById('billsList').innerHTML = html;
        }

        function showAddBill() {
            const memberEmail = prompt('Member Email:');
            const amount = prompt('Amount (₹):');
            
            if (memberEmail && amount) {
                const bill = {
                    id: Date.now(),
                    memberEmail,
                    amount,
                    date: new Date().toISOString().split('T')[0],
                    status: 'paid'
                };
                data.bills.push(bill);
                localStorage.setItem('gym_bills', JSON.stringify(data.bills));
                alert('Bill created!');
                renderBills();
                updateStats();
            }
        }

        function renderPackages() {
            const html = data.packages.length ? data.packages.map(p => `
                <div class="item-card">
                    <h5>${p.name}</h5>
                    <p><strong>Duration:</strong> ${p.duration} months</p>
                    <p><strong>Price:</strong> ₹${p.price}</p>
                    <p>${p.features || ''}</p>
                </div>
            `).join('') : '<p>No packages yet</p>';
            document.getElementById('packagesList').innerHTML = html;
        }

        function showAddPackage() {
            const name = prompt('Package Name:');
            const duration = prompt('Duration (months):');
            const price = prompt('Price (₹):');
            
            if (name && duration && price) {
                data.packages.push({ name, duration, price, features: '' });
                localStorage.setItem('gym_packages', JSON.stringify(data.packages));
                alert('Package added!');
                renderPackages();
            }
        }

        function renderSupplements() {
            const html = data.supplements.length ? data.supplements.map(s => `
                <div class="item-card">
                    <h5>${s.name}</h5>
                    <p><strong>Price:</strong> ₹${s.price}</p>
                    <p>${s.description || ''}</p>
                </div>
            `).join('') : '<p>No supplements yet</p>';
            document.getElementById('supplementsList').innerHTML = html;
        }

        function showAddSupplement() {
            const name = prompt('Supplement Name:');
            const price = prompt('Price (₹):');
            
            if (name && price) {
                data.supplements.push({ name, price, description: '' });
                localStorage.setItem('gym_supplements', JSON.stringify(data.supplements));
                alert('Supplement added!');
                renderSupplements();
            }
        }

        function renderDiets() {
            const html = data.diets.length ? data.diets.map(d => `
                <div class="item-card">
                    <h5>${d.name}</h5>
                    <p><strong>Calories:</strong> ${d.calories}</p>
                    <p>${d.meal || ''}</p>
                </div>
            `).join('') : '<p>No diet plans yet</p>';
            document.getElementById('dietList').innerHTML = html;
        }

        function showAddDiet() {
            const name = prompt('Diet Plan Name:');
            const calories = prompt('Calories:');
            
            if (name && calories) {
                data.diets.push({ name, calories, meal: '' });
                localStorage.setItem('gym_diets', JSON.stringify(data.diets));
                alert('Diet added!');
                renderDiets();
            }
        }

        function renderMemberReceipts() {
            const myBills = data.bills.filter(b => b.memberEmail === user.email);
            const html = myBills.length ? myBills.map(b => `
                <div class="item-card">
                    <h5>Receipt #${b.id}</h5>
                    <p><strong>Amount:</strong> ₹${b.amount}</p>
                    <p><strong>Date:</strong> ${b.date}</p>
                    <span class="badge-${b.status}">${b.status}</span>
                    <button class="btn btn-sm btn-primary mt-2" onclick="downloadReceipt(${b.id})">
                        <i class="fas fa-download"></i> Download
                    </button>
                </div>
            `).join('') : '<p>No receipts yet</p>';
            document.getElementById('memberReceipts').innerHTML = html;
        }

        function downloadReceipt(id) {
            alert('Receipt downloaded!');
            log('Download Receipt', id);
        }

        function renderMemberNotifications() {
            const notifications = [
                { title: 'Payment Due', message: 'Your monthly fee is due on 1st', type: 'warning' },
                { title: 'New Offer', message: '20% off on supplements this month!', type: 'success' }
            ];
            
            const html = notifications.map(n => `
                <div class="item-card">
                    <h5>${n.title}</h5>
                    <p>${n.message}</p>
                    <span class="badge-${n.type === 'warning' ? 'pending' : 'active'}">${n.type}</span>
                </div>
            `).join('');
            document.getElementById('memberNotifications').innerHTML = html;
        }

        function renderMemberSupplements() {
            renderSupplements();
            document.getElementById('memberSupplements').innerHTML = document.getElementById('supplementsList').innerHTML;
        }

        function renderMemberDiet() {
            const html = data.diets.length ? data.diets[0] ? `
                <div class="item-card">
                    <h5>${data.diets[0].name}</h5>
                    <p><strong>Daily Calories:</strong> ${data.diets[0].calories}</p>
                    <p>${data.diets[0].meal || 'Balanced diet with proteins and carbs'}</p>
                </div>
            ` : '<p>No diet assigned</p>' : '<p>No diet plans available</p>';
            document.getElementById('memberDiet').innerHTML = html;
        }

        console.log('GYM Management System loaded');
    