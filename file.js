let users = JSON.parse(localStorage.getItem('users')) || []
let orders = JSON.parse(localStorage.getItem('orders')) || []

const reg_login = document.querySelector('#reg_login')
const reg_password = document.querySelector('#reg_password')
const reg_fio = document.querySelector('#reg_fio')
const reg_phone = document.querySelector('#reg_phone')
const reg_email = document.querySelector('#reg_email')
const form = document.querySelector('.formly')

const reg_button = document.querySelector('.reg_button')

const au_login = document.querySelector('#au_login')
const au_password = document.querySelector('#au_password')

const au_button = document.querySelector('.button_au')

if (form && reg_login) {
    form.addEventListener('submit', function(i){
        i.preventDefault()
        if (reg_login.value && reg_password.value && reg_fio.value && reg_phone.value && reg_email.value) {
            if (users.find(u => u.login === reg_login.value)) {
                alert('Пользователь с таким логином уже существует!')
                return
            }
            let user = {
                "login": reg_login.value,
                "password": reg_password.value,
                "fio": reg_fio.value,
                "phone": reg_phone.value,
                "email": reg_email.value
            }
            users.push(user)
            localStorage.setItem('users', JSON.stringify(users))
            localStorage.setItem('currentUser', reg_login.value)
            alert(`Вы успешно зарегистрировались, ${reg_fio.value}!`)
            window.location.href = 'order.html'
        }
    })
}

const auForm = document.querySelector('#au_login')?.closest('form');
if (auForm) {
    auForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const login = document.querySelector('#au_login').value;
        const password = document.querySelector('#au_password').value;

        if (login === 'Conf2027' && password === 'Demo77') {
            localStorage.setItem('isAdmin', 'true');
            alert('Добро пожаловать в панель администратора!');
            window.location.href = 'admin.html';
            return;
        }

        const user = users.find(u => u.login === login && u.password === password);
        if (user) {
            localStorage.setItem('currentUser', login);
            alert(`Добро пожаловать, ${user.fio}!`);
            window.location.href = 'order.html';
        } else {
            alert('Неверный логин или пароль');
        }
    });
}

const orderForm = document.querySelector('#orderForm');
if (orderForm) {
    orderForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const currentUser = localStorage.getItem('currentUser');
        if (!currentUser) {
            alert('Сначала войдите в аккаунт!');
            window.location.href = 'au.html';
            return;
        }
        const room = document.querySelector('#room').value;
        const date = document.querySelector('#date').value;
        const payment = document.querySelector('input[name="payment"]:checked').value;

        orders = JSON.parse(localStorage.getItem('orders')) || []

        orders.push({
            id: Date.now(),
            user: currentUser,
            room,
            date,
            payment,
            status: 'Новая',
            review: ''
        });
        localStorage.setItem('orders', JSON.stringify(orders))
        alert('Заявка отправлена администратору!');
        window.location.href = 'my_orders.html';
    });
}

const ordersContainer = document.querySelector('#ordersContainer');
if (ordersContainer) {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
        alert('Сначала войдите в аккаунт!');
        window.location.href = 'au.html';
    } else {
        const myOrders = (JSON.parse(localStorage.getItem('orders')) || []).filter(o => o.user === currentUser);
        if (myOrders.length === 0) {
            ordersContainer.innerHTML = '<p>У вас пока нет заявок.</p>';
        } else {
            myOrders.forEach(o => {
                let statusClass = o.status === 'Новая' ? 'status-new' :
                                  o.status === 'Мероприятие назначено' ? 'status-assigned' : 'status-done';

                ordersContainer.innerHTML += `
                <div class="order-card">
                    <p><strong>Помещение:</strong> ${o.room}</p>
                    <p><strong>Дата:</strong> ${o.date}</p>
                    <p><strong>Оплата:</strong> ${o.payment}</p>
                    <p><strong>Статус:</strong> <span class="${statusClass}">${o.status}</span></p>
                    <p><strong>Отзыв:</strong> ${o.review || '—'}</p>
                    <div class="actions">
                        <input type="text" class="form-control review-input" placeholder="Ваш отзыв" data-id="${o.id}" value="${o.review}">
                    </div>
                </div>` ;
            });

            document.querySelectorAll('.review-input').forEach(input => {
                input.addEventListener('change', function() {
                    const id = Number(this.dataset.id);
                    const updated = JSON.parse(localStorage.getItem('orders')) || [];
                    const order = updated.find(o => o.id === id);
                    if (order) {
                        order.review = this.value;
                        localStorage.setItem('orders', JSON.stringify(updated));
                        alert('Спасибо за отзыв!');
                    }
                });
            });
        }
    }
}

if (document.querySelector('#adminPanel')) {
    const isAdmin = localStorage.getItem('isAdmin');
    if (isAdmin === 'true') {
        renderAllOrders();
    } else {
        alert('Доступ запрещён. Войдите как администратор.');
        window.location.href = 'au.html';
    }
}

function renderAllOrders() {
    const allOrders = document.querySelector('#allOrders');
    const storedOrders = JSON.parse(localStorage.getItem('orders')) || [];

    if (storedOrders.length === 0) {
        allOrders.innerHTML = '<p>Заявок пока нет.</p>';
        return;
    }

    allOrders.innerHTML = '';
    storedOrders.forEach(o => {
        allOrders.innerHTML += `
        <div class="admin-order">
            <p><strong>Пользователь:</strong> ${o.user}</p>
            <p><strong>Помещение:</strong> ${o.room}</p>
            <p><strong>Дата:</strong> ${o.date}</p>
            <p><strong>Оплата:</strong> ${o.payment}</p>
            <p><strong>Статус:</strong>
                <select class="status-select form-select" data-id="${o.id}">
                    <option ${o.status === 'Новая' ? 'selected' : ''}>Новая</option>
                    <option ${o.status === 'Мероприятие назначено' ? 'selected' : ''}>Мероприятие назначено</option>
                    <option ${o.status === 'Завершено' ? 'selected' : ''}>Завершено</option>
                </select>
            </p>
        </div>` ;
    });

    document.querySelectorAll('.status-select').forEach(select => {
        select.addEventListener('change', function() {
            const id = Number(this.dataset.id);
            const updated = JSON.parse(localStorage.getItem('orders')) || [];
            const order = updated.find(o => o.id === id);
            if (order) {
                order.status = this.value;
                localStorage.setItem('orders', JSON.stringify(updated));
                alert('Статус заявки обновлён');
            }
        });
    });
}