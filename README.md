# El Príncipe: pedidos online

Node + Express 5 + EJS + MySQL + Sequelize. El cliente elige sucursal, arma el pedido, marca dónde lo recibe y lo manda por WhatsApp. El local maneja precios, stock, sucursales y pedidos desde `/admin`.

## Usarlo en tu PC

1. Crear una base vacía `el_principe` (utf8mb4).
2. Copiar `.env.example` a `.env` y completarlo.
3. `npm install`
4. `npm run db:instalar` crea las tablas y carga el catálogo. Se puede repetir: no borra ni pisa datos. Al actualizar el proyecto, volver a correrlo: agrega las columnas nuevas.
5. `npm run admin` crea tu usuario del panel (o le cambia la contraseña).
6. `npm run dev`

## Subirlo al servidor

Tiene que ir en un subdominio propio (`elprincipe.veltaweb.com.ar`), no en una carpeta del sitio principal: el sitio principal bloquea la ubicación del celular. Además necesita HTTPS, porque sin eso el navegador no da la ubicación.

1. DNS: registro A `elprincipe` apuntando a la IP del servidor.
2. En el servidor, crear la base y un usuario de MySQL solo para este proyecto.
3. Descomprimir el proyecto en su carpeta y crear el `.env`:
   - `NODE_ENV=production`
   - `PORT=` un puerto que no use otro cliente
   - `APP_URL=https://elprincipe.veltaweb.com.ar`
   - `SESSION_SECRET=` una clave nueva
   - los datos de MySQL
4. `npm ci --omit=dev`, `npm run db:instalar` y `npm run admin`.
5. `pm2 start src/app.js --name el-principe && pm2 save` (o lo que uses con los otros clientes).
6. nginx, y después el certificado (`certbot --nginx -d elprincipe.veltaweb.com.ar`):

```nginx
server {
  listen 80;
  server_name elprincipe.veltaweb.com.ar;
  client_max_body_size 6m;

  location / {
    proxy_pass http://127.0.0.1:PUERTO;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

`Host` y `X-Forwarded-Proto` son obligatorios: sin ellos no se guarda la sesión ni se aceptan los formularios. Las cabeceras de seguridad las pone la aplicación; no agregar en nginx una `Permissions-Policy` con `geolocation=()`.

## Antes de abrirla al público

- WhatsApp de cada sucursal (Panel > Sucursales). Hoy las tres usan un número de prueba.
- Costo de envío y distancia máxima. Vacíos: "A confirmar" y sin límite.
- Latitud y longitud de cada local: son aproximadas.
- Precios de oferta, y los productos que dicen "Precio a confirmar".
- `MODO_PRUEBA=false` en el `.env` y reiniciar: saca el cartel y permite que Google la muestre.

## Copias de seguridad

La base y `public/img/productos/` (ahí van las fotos subidas desde el panel).
