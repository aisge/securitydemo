insert into student (userid, firstname, lastname) values ('it0001', 'Max', 'Muster');
insert into student (userid, firstname, lastname) values ('it0002', 'Susi', 'Sonne');
insert into student (userid, firstname, lastname) values ('it0003', 'Hansi', 'Huber');
insert into student (userid, firstname, lastname) values ('it0004', 'Berti', 'Bauer');

-- User- und Rollen-Tabelle für Elytron JDBC (keine Entities, daher hier anlegen)
-- Ein User kann mehrere Rollen haben -> eigene Tabelle quarkus_user_role (1:n)
drop table if exists quarkus_user_role;
drop table if exists quarkus_user;

create table quarkus_user (
  id int primary key,
  username varchar(255) not null unique,
  password varchar(255) not null,
  salt varchar(255),
  iteration_count integer
);

create table quarkus_user_role (
  user_id int not null references quarkus_user(id),
  role varchar(255) not null,
  primary key (user_id, role)
);

-- Passwort aller User: passme
insert into quarkus_user(id, username, password, salt, iteration_count) values (1, 'max', 'sjl8xkG1Mc/yQF1Nengx3Ogg57Y5F0c=', 'ZE9EKfds3D7VT/0bTNCIgg==', 10);
insert into quarkus_user(id, username, password, salt, iteration_count) values (2, 'susi', 'aPnJAMErXgXIR1RlsB1yegY2JmNeXps=', 'pc9CKhxWJmag8dbHzg7yKA==', 10);
insert into quarkus_user(id, username, password, salt, iteration_count) values (3, 'hansi', 'aPnJAMErXgXIR1RlsB1yegY2JmNeXps=', 'pc9CKhxWJmag8dbHzg7yKA==', 10);

-- max hat die Rollen admin UND user, susi nur user, hansi keine Rolle
insert into quarkus_user_role(user_id, role) values (1, 'admin');
insert into quarkus_user_role(user_id, role) values (1, 'user');
insert into quarkus_user_role(user_id, role) values (2, 'user');
