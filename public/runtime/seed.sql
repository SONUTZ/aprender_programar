CREATE TABLE productos(id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, categoria TEXT NOT NULL, precio REAL NOT NULL, stock INTEGER NOT NULL);
CREATE TABLE clientes(id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE ventas(id INTEGER PRIMARY KEY, cliente_id INTEGER REFERENCES clientes(id), producto_id INTEGER REFERENCES productos(id), cantidad INTEGER NOT NULL, fecha TEXT NOT NULL);
INSERT INTO productos VALUES (1,'Rosas','Flores',25,20),(2,'Lirios','Flores',30,12),(3,'Tulipanes','Flores',40,8),(4,'Florero','Accesorios',35,10),(5,'Tarjeta','Accesorios',5,30);
INSERT INTO clientes VALUES (1,'Ana','999111222'),(2,'Luis',NULL),(3,'María','999333444'),(4,'Pedro',NULL);
INSERT INTO ventas VALUES (1,1,1,6,'2026-01-05'),(2,2,2,4,'2026-01-06'),(3,1,3,3,'2026-01-07'),(4,3,1,4,'2026-01-08'),(5,2,2,2,'2026-01-09'),(6,3,4,1,'2026-01-10');
