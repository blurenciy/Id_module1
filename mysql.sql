create database conferences;
use conferences;

create table users (
user_id int auto_increment primary key,
user_fio varchar(150) not null,
user_bd date,
email varchar(100),
phone varchar(15)
);

create table rooms_type (
room_type_id int auto_increment primary key,
room_type_name varchar(50) unique not null
);

create table rooms(
room_id int auto_increment primary key,
room_type_id int not null,
people_count int,
foreign key (room_type_id) references rooms_type(room_type_id)
);

create table payments (
payment_id int auto_increment primary key,
user_id int,
payment_method enum ("Наличные", "Безналичные"),
foreign key (user_id) references users(user_id)
);

create table requests (
request_id int auto_increment primary key,
id_user int not null,
id_room int not null,
id_payment int not null,
stat_us enum("Подтверждено", "Отклонено"),
created_at datetime,
ended_at datetime,
foreign key (id_user) references users(user_id),
foreign key (id_room) references rooms(room_id),
foreign key (id_payment) references payments(payment_id)
);


insert into users(user_id, user_fio, user_bd, email, phone) values
(1, 'Иванов Иван Иванович', '1990-01-01' , 'ivan@mail.ru', ''),
(2, 'Сергеев Сергей Сергеевич', '1980-01-01', '', '+71233211221'),
(3, 'Федоров Федор Федорович', '1975-03-04', '', '');

select * from users;

insert into rooms_type(room_type_id, room_type_name) values
(9, 'Аудитория'),
(8, 'Коворкинг'),
(7, 'Кинозал');

select * from rooms_type;

insert into rooms(room_id, room_type_id, people_count) values
(10, 9, 2),
(11, 8, 3),
(12, 7, 5);

select * from rooms;

insert into payments(payment_id, user_id, payment_method) values
(50, 1, "Наличные"),
(51, 2, "Наличные"),
(52, 3, "Безналичные");

select * from payments;

insert into requests(request_id, id_user, id_room, id_payment, stat_us, created_at, ended_at) values
(20, 1, 10, 50, "Подтверждено", "2020-03-04", "2020-04-04"),
(21, 2, 11, 51, "Отклонено", "2023-05-05", "2024-01-01"),
(22, 3, 12, 52, "Подтверждено", "2026-09-01", "2026-12-20");

select * from requests;

-- 1. Вывести всех пользователей из таблицы users.
select * from users;

-- 2. Вывести ФИО и email пользователей, у которых email пустой.

select user_fio, email from users 
where email = '';

-- 3. Вывести названия всех типов помещений в алфавитном порядке.

select room_type_name from rooms_type 
order by room_type_name;

-- 4. Вывести два помещения с наибольшим количеством людей.

select * from rooms 
order by room_id desc limit 2;

-- 5. Вывести ФИО и дату рождения пользователей, родившихся после 1985 года, отсортировав по дате рождения.

select user_fio, user_bd from users
where year(user_bd) > 1985
order by user_bd;

-- 6. Вывести название типа помещения и количество помещений этого типа.

select room_type_name, count(room_id) from rooms_type
join rooms on rooms.room_type_id = rooms_type.room_type_id
group by room_type_name;

-- 7. Вывести номер заявки, ФИО пользователя, тип помещения и статус заявки.

select request_id, user_fio, room_type_name, stat_us from requests
join users on id_user = user_id
join rooms on id_room = room_id
join rooms_type on rooms.room_type_id = rooms_type.room_type_id;

-- 8. Вывести статус заявки и количество заявок с каждым статусом.

select stat_us, count(*) from requests
group by stat_us;

-- 9. Вывести ФИО пользователя и способ оплаты для пользователей, у которых есть запись в таблице payments.

select user_fio, payment_method from users
join payments on payments.user_id = users.user_id
where payment_id != '';

-- 10. Вывести ФИО пользователя(у которого подтверждённый статус заявки), общее количество его заявок, количество подтверждённых заявок, дату первой и дату последней заявки, отсортировав по общему количеству заявок по убыванию.

select user_fio, count(request_id), count(stat_us), min(created_at), max(created_at) from users
join requests on user_id = id_user
where stat_us = "Подтверждено"
group by user_fio
order by count(request_id) desc;
