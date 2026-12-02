# Informe – LockBox256

**Proyecto final de Ciberseguridad – Proyecto 5: Cifrador/descifrador de archivos**

## Nathalie Sánchez Trujillo

 **Desplegado:** https://lockbox--lockbox-web--hx66yjvx9rxp.code.run

---
---

## 1. Cómo se hizo el programa

### 1.1 Investigación inicial

Antes de definir cómo iba a ser el proyecto, busqué en internet cifradores y descifradores de archivos en línea para entender mejor de qué trataba este tipo de herramienta. Probé varios para ver cómo funcionaban, qué pedían como entrada, cómo entregaban el archivo cifrado y como era la interfaz.

Todos cumplían su función, pero tenían interfaces muy sencillas, por decirlo de alguna manera, arcaicas un formulario con un botón para subir el archivo, un campo de contraseña y un botón de enviar. Ahí vi una oportunidad de hacer algo más agradable de usar.

### 1.2 Mi idea: un tipo chatbot

Se me ocurrió darle a la aplicación la forma de un chat, parecido a los asistentes de inteligencia artificial que usamos hoy, o como un chatbot. En lugar de llenar un formulario, el usuario le manda a un "bot", los archivos o mensajes que quiere cifrar o descifrar, y el bot le responde con el resultado.

Lo primero que hice, antes de escribir cualquier línea de código, fue crear la mascota que haría de bot: **Lockbox**, un pequeño robot con forma de gatito, una pantalla como cara y una cola de cable USB-C. Para diseñarla usé Gemini.

Además, quise que la mascota no fuera una imagen fija sino que **cambiara de estado según lo que pasa en la aplicación**. Por eso le pedí a Gemini una versión de Lockbox para cada situación y luego que las convirtiera en GIF animados. A los GIF les quité el fondo con ezgif.com. Los estados son:

| Estado | Cuándo aparece |
|---|---|
| Saludo | Al abrir la aplicación |
| Pensando | Mientras se cifra o descifra |
| Cifrado | Cuando un archivo o texto se cifra con éxito |
| Descifrado | Cuando se descifra y la integridad se verifica |
| Preocupado | Cuando la contraseña es incorrecta o el contenido fue rechazado |
| Alarma | Cuando el SHA-256 calculado no coincide con el almacenado |

Se puede encontrar en frontend/src/assets/lockbox/

### 1.3 Elección de tecnologías

Para el **frontend** elegí **React con TypeScript**, porque es lo que estoy trabajando actualmente en el curso de Computación en Internet III (Compunet 3), donde usamos Next.js y NestJS. Como ya conocía ese ecosistema, me resultaba más cómodo construir la interfaz con estas herramientas. Como servidor de desarrollo y empaquetador usé **Vite**, y para los estilos **Tailwind CSS**.

Para el **backend** usé **Python** con **FastAPI**. Para llegar a esta decisión me apoyé en la IA: le pedí varias opciones de lenguajes, librerías y combinaciones posibles para este tipo de proyecto, con sus ventajas y desventajas, y a partir de esas recomendaciones tomé la decisión. Elegí Python porque su librería `cryptography` es estándar y está auditada, e incluye PBKDF2, AES y SHA-256, y FastAPI porque permite construir una API REST de forma sencilla y genera documentación automática.

Así, el proyecto quedó separado en dos partes que se comunican por HTTP:

- `backend/`: API REST en Python + FastAPI, donde está toda la lógica criptográfica.
- `frontend/`: interfaz de chat en React + TypeScript que consume esa API.

### 1.4 Seguridad 

Para enfocar el proyecto más en el curso de Ciberseguridad, le pedí a la IA consejos sobre qué podía tener la aplicación para que no solo fuera útil, sino también segura. Me dió 4 recomendaciones que implementé:

1. **Autenticación de la cabecera con AES-GCM.** El archivo cifrado tiene una cabecera sin cifrar con el salt, el nonce, las iteraciones y el SHA-256 del original, porque se necesitan para descifrar. Esa cabecera se pasa a AES-GCM como *datos asociados* (AAD): no se cifra, pero sí queda sellada. Si alguien modifica cualquier byte de la cabecera, por ejemplo el hash almacenado, el descifrado falla.
2. **Límite de tamaño de archivo.** Se aceptan archivos de máximo 20 MB, validados tanto en el frontend como en el backend, para evitar que alguien sature la memoria del servidor (denegación de servicio).
3. **Límite de peticiones.** Cada dirección IP puede hacer máximo 30 peticiones por minuto. Esto dificulta los ataques de fuerza bruta contra la contraseña de un archivo cifrado.
4. **CORS restringido.** La API solo acepta peticiones desde el navegador si vienen del dominio del frontend, para que otras páginas web no puedan usarla desde el navegador de un visitante.

### 1.5 Construcción
 Durante la implementación me apoyé en la IA para generar y revisar el código, mientras yo tomaba las decisiones de diseño y validaba que todo funcionara.

 **1. Estructura del proyecto.** Lo primero fue crear el repositorio en GitHub y organizar las carpetas: `backend/` para la API en Python y `frontend/` para la interfaz en React. Dentro del backend separé el código en capas: `core/` para la criptografía, `services/` para la lógica que une las piezas y `api/` para las rutas HTTP.

**2. La mascota en el proyecto.** Agregué los GIF de Lockbox a la carpeta de recursos del frontend.

**3. Núcleo criptográfico.** Después construí la parte más importante del enunciado, cada pieza en su propio archivo:
- `kdf.py`: deriva la clave de 256 bits a partir de la contraseña con PBKDF2-HMAC-SHA256, 600.000 iteraciones y un salt aleatorio de 16 bytes.
- `cipher.py`: cifra y descifra con AES-256 en modo GCM, usando un nonce aleatorio de 12 bytes.
- `hashing.py`: calcula el SHA-256 y compara hashes en tiempo constante.
- `file_format.py`: define el formato del archivo `.enc`: una cabecera de 69 bytes (identificador `LKBX`, versión, iteraciones, salt, nonce y SHA-256 del original) seguida de los datos cifrados.

**4. Servicio de cifrado.** Con las piezas listas, armé el servicio que las combina en el orden correcto. Para cifrar: calcular el SHA-256, generar el salt y el nonce, derivar la clave, armar la cabecera y cifrar. Para descifrar: leer la cabecera, derivar de nuevo la clave, descifrar, recalcular el SHA-256 y compararlo con el almacenado. Aquí agregué también el cifrado de texto, que reutiliza el mismo proceso y convierte el resultado a Base64 con el prefijo `LB256:`.


**5. API con FastAPI.** Luego expuse el servicio como una API REST con rutas para cifrar y descifrar archivos y textos, La probé desde la documentación automática de FastAPI (`/docs`) y desde la terminal: cifré un archivo, lo descifré y comprobé que el resultado era idéntico al original byte por byte.

**6. Interfaz de chat.** Con el backend funcionando, construí el frontend: el cliente que se comunica con la API, la lógica del chat y los componentes visuales. Entre ellos, la pantalla de bienvenida con las dos tarjetas para arrastrar archivos, las burbujas de mensajes, la barra para escribir con el selector Cifrar/Descifrar, los campos de contraseña con medidor de fuerza y las tarjetas de resultado con el botón de descarga y la verificación de integridad. 

**7. Cómo se actualiza la mascota.** La mascota funciona como un componente de React llamado `Lockbox`, que recibe un solo dato: el estado que debe mostrar (`greeting`, `thinking`, `encrypted`, `decrypted`, `worried` o `alarm`). Cada estado corresponde a un GIF guardado en `frontend/src/assets/lockbox/` con exactamente ese nombre, por ejemplo `thinking.gif` o `alarm.gif`. El componente carga todas las imágenes de esa carpeta y muestra la que coincide con el estado recibido.

---

### El proyecto en resumen:

| Criterio | Cómo lo hice | Dónde está |
|---|---|---|
| Recibir cualquier archivo y una contraseña | El usuario arrastra el archivo a la tarjeta "Cifrar archivo" (o lo adjunta con el clip) y escribe su contraseña | `backend/app/api/routes/files.py` |
| Sacar una clave de 256 bits de la contraseña usando PBKDF2 | Uso PBKDF2 con SHA-256. Mezcla la contraseña con un valor aleatorio (salt) 600.000 veces y saca una clave de 256 bits | `backend/app/core/kdf.py` |
| Cifrar el archivo con AES usando esa clave | Cifro con AES-256 en modo GCM, que además de cifrar detecta si alguien modificó el archivo | `backend/app/core/cipher.py` |
| Guardar el resultado en otro archivo | Se descarga un archivo nuevo terminado en `.enc` y el original queda igual | `backend/app/api/routes/files.py` |
| Que el archivo cifrado tenga el SHA-256 del original | Antes de cifrar calculo el SHA-256 del archivo y lo guardo al inicio del `.enc`, en la cabecera | `backend/app/core/hashing.py` y `backend/app/core/file_format.py` |
| Recibir un archivo cifrado y la contraseña | El usuario arrastra el `.enc` a la tarjeta "Descifrar archivo" y escribe la contraseña | `backend/app/api/routes/files.py` |
| Descifrarlo y guardar el resultado en un archivo nuevo | Se descifra y se descarga con su nombre original | `backend/app/services/crypto_service.py` |
| Calcular el SHA-256 del archivo descifrado y compararlo con el guardado | Calculo de nuevo el SHA-256 y lo comparo con el que estaba en la cabecera. Si son iguales, Lockbox muestra "Integridad verificada"; si no, se pone en alarma | `backend/app/services/crypto_service.py` y `frontend/src/components/chat/IntegrityBadge.tsx` |



---

## 2. Dificultades

## 2. Dificultades

**1. Adaptar los GIF de la mascota a la interfaz.** Las animaciones que generé salieron en formato horizontal (640×360 píxeles) y pesadas, de unos 3 MB cada una. Además, venían con fondo, así que tuve que quitárselo a cada una con ezgif.com. Hubo que ampliarla y ajustar el recorte para que se viera bien. 


**2. Probar el estado de alarma.** Quería comprobar que la aplicación detecta cuando el SHA-256 del archivo descifrado no coincide con el almacenado. Mi primera idea fue modificar a mano un archivo `.enc`, pero Lockbox siempre respondía "preocupado" y nunca mostraba la alarma. Con apoyo de la IA, me ayudó a entender que la razón es que AES-GCM protege la cabecera donde está guardado el hash: si se modifica cualquier byte, el descifrado se rechaza antes de llegar a comparar los hashes. Para probar la verificación del SHA-256 tuve que generar a propósito un archivo cifrado con la contraseña correcta, pero con un hash falso en la cabecera. Esto me hizo entender que la aplicación tiene dos capas de verificación distintas: AES-GCM detecta cualquier alteración del archivo cifrado, y el SHA-256 confirma que el resultado final es idéntico al original.

**4. Error de React.** Al abrir la aplicación por primera vez aparecía el error "Invalid hook call" y la interfaz no cargaba bien, aunque al recargar la página todo funcionaba. El problema era que Vite preparaba algunas librerías después de cargar la página y terminaban existiendo dos copias de React al mismo tiempo. Lo resolví configurando Vite para que preparara esas librerías desde el arranque.

---

## 3. Conclusiones

**1. La contraseña no es la clave.** Antes de este proyecto pensaba que el archivo se cifraba directamente con la contraseña. Aprendí que una contraseña es corta y fácil de adivinar, y que por eso se usa PBKDF2 para convertirla en una clave de 256 bits. Al repetir el proceso 600.000 veces, por ejemplo a mí me toma menos de un segundo, pero a alguien que quiera probar millones de contraseñas le tomaría muchísimo tiempo. El salt aleatorio hace que la misma contraseña genere una clave distinta en cada archivo.

**2. No todo lo que se guarda en el archivo tiene que ser secreto.** El salt, el nonce y las iteraciones van sin cifrar dentro del `.enc`, y eso no es un problema, porque sin la contraseña no sirven para nada. Lo único secreto es la contraseña, y esa nunca se guarda en ninguna parte.

**3. Cifrar no es lo mismo que verificar.** Cifrar protege que nadie pueda leer el archivo, pero no garantiza que nadie lo haya cambiado. Por eso el enunciado pide el SHA-256: para comprobar que el archivo descifrado es exactamente igual al original. Al probar el estado de alarma entendí que mi aplicación tiene dos verificaciones: AES-GCM detecta si alguien tocó el archivo cifrado, y el SHA-256 confirma que el resultado final es idéntico al original.

**4. Una aplicación segura no es solo la criptografía.** Además de cifrar bien, tuve que pensar en cómo alguien podría abusar de la aplicación: subiendo archivos enormes, probando contraseñas sin parar o usando la API desde otra página. Por eso agregué el límite de tamaño, el límite de intentos por minuto y CORS. Me di cuenta de que la seguridad también está en los detalles alrededor del algoritmo.

**5. La seguridad también puede ser agradable de usar.** Los cifradores que encontré en internet funcionaban, pero eran poco amigables. Con la idea del chat y de Lockbox quise mostrar que una herramienta de seguridad puede ser fácil de entender: la mascota le dice al usuario de forma visual si todo salió bien, si la contraseña es incorrecta o si el archivo fue alterado.

---

## 4. Cómo ejecutarlo

**Requisitos:** Python 3.11 o superior y Node.js 18 o superior.

**1. Backend** (en una terminal, dentro de la carpeta `backend`):

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

En macOS o Linux, el segundo comando es `source venv/bin/activate`.

La API queda en `http://localhost:8000`, y su documentación interactiva en `http://localhost:8000/docs`.

**2. Frontend** (en otra terminal, dentro de la carpeta `frontend`):

```bash
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`.

**3. Uso:**
- Para **cifrar**, arrastra un archivo a la tarjeta "Cifrar archivo" (o escribe un mensaje en el chat), crea una contraseña, confírmala y envía. Descarga el `.enc` resultante.
- Para **descifrar**, arrastra el `.enc` a la tarjeta "Descifrar archivo" (o pega un texto `LB256:…`), escribe la contraseña y envía. Lockbox muestra si la integridad se verificó.

