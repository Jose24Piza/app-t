# Funciones principales de la App Triomphe Bienes Raíces

Este documento reúne el código más importante de la aplicación (Ionic 8 + Angular 17 + Capacitor 5) y explica cómo funciona cada parte. Los fragmentos se tomaron del repositorio. Para que se lean mejor se quitaron mensajes de consola y partes repetidas, marcadas con `// ...`.

## Contenido

1. [Configuración de la API](#1-configuración-de-la-api)
2. [Autenticación: inicio y cierre de sesión](#2-autenticación-inicio-y-cierre-de-sesión)
3. [Comunicación con el backend](#3-comunicación-con-el-backend)
4. [Catálogo: búsqueda y filtros](#4-catálogo-búsqueda-y-filtros)
5. [Captura de prospectos (leads) y WhatsApp](#5-captura-de-prospectos-leads-y-whatsapp)
6. [Alta y edición de propiedades](#6-alta-y-edición-de-propiedades)
7. [Galería de imágenes](#7-galería-de-imágenes)
8. [Ficha técnica en PDF](#8-ficha-técnica-en-pdf)
9. [Utilidades](#9-utilidades)

---

## 1. Configuración de la API

**Archivo:** `src/environments/environment.prod.ts`

```ts
export const environment = {
  production: true,
  apiUrl: 'https://app.triomphebienesraices.com.mx'   // servidor en producción
};
```

**Cómo funciona:** todos los servicios construyen sus URLs a partir de `environment.apiUrl`. Para cambiar de servidor (por ejemplo, a uno local para pruebas) basta con modificar este valor; no hay que tocar el resto del código.

---

## 2. Autenticación: inicio y cierre de sesión

### 2.1 Servicio de autenticación

**Archivo:** `src/app/auth.service.ts`

```ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'authToken';
  private userKey = 'userData';
  private apiUrl = `${environment.apiUrl}/api/auth`;

  constructor(private http: HttpClient) { }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }

  storeToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  storeUserData(userData: any) {
    localStorage.setItem(this.userKey, JSON.stringify(userData));
    localStorage.setItem('isLoggedIn', 'true');
  }

  getUserData(): any {
    const data = localStorage.getItem(this.userKey);
    return data ? JSON.parse(data) : null;
  }

  // true si el usuario con sesión tiene alguno de estos roles
  hasRole(roles: string[]): boolean {
    return roles.includes(this.getUserData()?.role);
  }

  canManageProperties(): boolean {
    return this.hasRole(ROLES_INVENTARIO);
  }

  // Decodifica el payload del JWT (sin verificar la firma) para leer 'exp'
  private decodeToken(token: string): any | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64).split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  }

  private isTokenExpired(token: string | null): boolean {
    if (!token) return true;
    const payload = this.decodeToken(token);
    if (!payload || !payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  }

  isLoggedIn(): boolean {
    const isLoggedInFlag = localStorage.getItem('isLoggedIn') === 'true';
    const hasUserData = !!localStorage.getItem(this.userKey);
    const token = this.getToken();

    if (!isLoggedInFlag || !hasUserData || !token) return false;

    if (this.isTokenExpired(token)) {
      this.logout();   // token vencido: se limpia la sesión
      return false;
    }
    return true;
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    localStorage.removeItem('isLoggedIn');
  }
}
```

**Cómo funciona:**

- **`login()`** envía el correo y la contraseña a la API (`POST /api/auth/login`). Si son correctos, el servidor responde con un **token JWT** y los datos del usuario.
- **`storeToken()` y `storeUserData()`** guardan el token y los datos del usuario (nombre, correo y rol) en el `localStorage` del navegador o del teléfono. Así la sesión se mantiene aunque se cierre la app.
- **`isLoggedIn()`** considera que hay sesión solo si se cumplen tres condiciones: existe la bandera `isLoggedIn`, hay datos del usuario y hay un token. Además, **lee la fecha de vencimiento (`exp`) del token**. Si ya venció, cierra la sesión automáticamente.
- **`decodeToken()`** lee el contenido del JWT, que está en Base64URL. No verifica la firma, porque eso solo puede hacerlo el servidor. Solo se usa para conocer la fecha de vencimiento.
- **`hasRole()`** compara el rol del usuario con una lista de roles permitidos. Se usa para mostrar u ocultar botones y para proteger rutas.
- **`logout()`** borra del almacenamiento todo lo relacionado con la sesión.

### 2.2 Pantalla de inicio de sesión

**Archivo:** `src/app/logis/logis.page.ts`

```ts
async login() {
  if (!this.email || !this.password) {
    // muestra alerta: "Por favor ingresa correo y contraseña"
    return;
  }

  const loading = await this.loadingController.create({ message: 'Iniciando sesión...' });
  await loading.present();

  this.authService.login(this.email, this.password).subscribe({
    next: async (response: any) => {
      await loading.dismiss();

      if (response && response.message === "Login successful" && response.token) {
        const userData = {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          role: response.user.role,
          loggedIn: true,
          loginTime: new Date().toISOString()
        };

        this.authService.storeToken(response.token);
        this.authService.storeUserData(userData);

        // alerta "¡Bienvenido!" ...
        this.router.navigate(['/administrar']);
      } else {
        // alerta "Credenciales incorrectas" ...
      }
    },
    error: async () => {
      await loading.dismiss();
      // alerta "Correo o contraseña incorrectos" ...
    }
  });
}
```

**Cómo funciona:**

1. Valida que se hayan escrito el correo y la contraseña.
2. Muestra un indicador de carga mientras espera la respuesta del servidor.
3. Si el servidor confirma el acceso **y envía un token**, guarda la sesión y lleva al usuario a la pantalla **Administrar**.
4. Si las credenciales son incorrectas o hay un error de red, muestra una alerta.

> El acceso a esta pantalla (`/logis`) no aparece como botón visible en el sitio público.

---

## 3. Comunicación con el backend

**Archivo:** `src/app/servicio-backend.service.ts`

```ts
@Injectable({ providedIn: 'root' })
export class ServicioBackendService {
  private apiUrl = `${environment.apiUrl}/api/properties`;

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getHeaders() {
    const token = this.authService.getToken();
    return new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  }

  // ----- Lecturas públicas -----
  obtenerPropiedades(params?: { [key: string]: string }): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, { params });
  }

  obtenerPropiedad(clave: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${clave}`);
  }

  // Igual, pero con token: el personal ve también propiedades apartadas o vendidas
  obtenerPropiedadesAdmin(params?: { [key: string]: string }): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, { params, headers: this.getHeaders() });
  }

  // ----- Escrituras (requieren token) -----
  agregarPropiedad(propiedad: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, propiedad, { headers: this.getHeaders() });
  }
  actualizarPropiedad(propiedad: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${propiedad.code}`, propiedad, { headers: this.getHeaders() });
  }
  eliminarPropiedad(clave: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${clave}`, { headers: this.getHeaders() });
  }

  // ----- Leads (público) -----
  crearLead(datos: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/api/leads`, datos);
  }
}
```

**Cómo funciona:**

- Este servicio concentra **todas las peticiones HTTP** relacionadas con propiedades, imágenes y prospectos. Las pantallas no llaman a la API directamente, sino que usan estos métodos.
- **`getHeaders()`** agrega el encabezado `Authorization: Bearer <token>`. Con él, el servidor identifica al usuario y su rol.
- **Las lecturas son públicas.** Cualquier visitante puede ver el catálogo sin iniciar sesión.
- **`obtenerPropiedadesAdmin()`** envía el token. Así el servidor sabe que la petición viene del personal y devuelve también las propiedades **apartadas o vendidas**, no solo las disponibles.
- **Las escrituras** (crear, editar y eliminar) siempre llevan el token, y el servidor valida el permiso.
- Cada método devuelve un `Observable` (RxJS). La pantalla se "suscribe" a él para recibir la respuesta o el error.

---

## 4. Catálogo: búsqueda y filtros

**Archivo:** `src/app/catalogo/catalogo.page.ts`

```ts
propiedadesTodas: any[] = []; // todo lo que devolvió el backend
propiedades: any[] = [];      // lo que se muestra después de filtrar

ciudadSeleccionada = '';
tipoSeleccionado = '';
categoriaSeleccionada = '';
businessLineSeleccionada = 'remate';   // "Remates" es la pestaña por defecto
precioMin: number | null = null;
precioMax: number | null = null;
recamarasMin: number | null = null;
banosMin: number | null = null;
busqueda = '';

ngOnInit() {
  this.obtenerPropiedades();
}

obtenerPropiedades() {
  this.servicioBackendService.obtenerPropiedades().subscribe(
    data => {
      this.propiedadesTodas = data;
      this.aplicarFiltros();
    },
    error => console.error('Error al obtener las propiedades:', error)
  );
}

aplicarFiltros() {
  const termino = this.busqueda.trim().toLowerCase();

  this.propiedades = this.propiedadesTodas.filter(p => {
    if (this.ciudadSeleccionada && p.city !== this.ciudadSeleccionada) return false;
    if (this.tipoSeleccionado && p.type !== this.tipoSeleccionado) return false;
    if (this.categoriaSeleccionada && p.category !== this.categoriaSeleccionada) return false;
    if (this.businessLineSeleccionada && p.businessLine !== this.businessLineSeleccionada) return false;

    const precio = Number(limpiarPrecio(p.price));
    if (this.precioMin != null && (!isFinite(precio) || precio < this.precioMin)) return false;
    if (this.precioMax != null && (!isFinite(precio) || precio > this.precioMax)) return false;

    if (this.recamarasMin != null && Number(p.bedrooms || 0) < this.recamarasMin) return false;
    if (this.banosMin != null && Number(p.bathrooms || 0) < this.banosMin) return false;

    if (termino) {
      const coincide =
        (p.title && p.title.toLowerCase().includes(termino)) ||
        (p.colonia && p.colonia.toLowerCase().includes(termino)) ||
        (p.code && p.code.toLowerCase().includes(termino));
      if (!coincide) return false;
    }
    return true;
  });
}

limpiarFiltros() {
  // regresa todos los filtros a su valor vacío ...
  this.aplicarFiltros();
}
```

**Cómo funciona:**

1. Al abrir el catálogo, `obtenerPropiedades()` descarga **una sola vez** todas las propiedades disponibles y las guarda en `propiedadesTodas`.
2. Cada vez que el usuario cambia un filtro o escribe en el buscador, se ejecuta `aplicarFiltros()`. Este método recorre la lista completa y deja solo las propiedades que cumplen **todos** los criterios a la vez:
   - **línea de negocio** (pestañas Remates, Crédito, Renta, Contado e Inversiones), **ciudad**, **tipo** y **categoría**;
   - **rango de precio** (mínimo y máximo);
   - **recámaras y baños** "N o más";
   - **texto libre** sobre el título, la colonia o la clave.
3. El resultado se guarda en `propiedades`, que es la lista que se ve en pantalla.

Como el filtrado se hace en el dispositivo, sobre datos ya descargados, la respuesta es **inmediata** y no hace falta pedir información al servidor cada vez.

---

## 5. Captura de prospectos (leads) y WhatsApp

**Archivo:** `src/app/catalogo/catalogo.page.ts`

```ts
abrirFormularioContacto(propiedad: any) {
  this.propiedadSeleccionada = propiedad;
  this.formData.clave = propiedad?.code || '';   // autocompleta la clave
  this.isModalOpen = true;
}

validateForm(): boolean {
  if (!this.formData.name || this.formData.name.trim() === '') return false;
  if (!this.formData.phone || this.formData.phone.trim() === '') return false;
  return true;
}

enviarMensaje() {
  if (!this.validateForm()) return;

  const detalle = this.propiedadSeleccionada
    ? `Propiedad ${this.formData.clave} — ${this.propiedadSeleccionada.colonia || ''}, ${cityLabel(this.propiedadSeleccionada.city)}.\n${this.formData.message || ''}`
    : this.formData.message;

  this.guardando = true;
  this.servicioBackendService.crearLead({
    name: this.formData.name,
    phone: this.formData.phone,
    email: this.formData.email,
    message: detalle,
    type: 'informacion',
  }).subscribe(
    () => {
      this.guardando = false;
      this.presentToast('Mensaje enviado, en breve te contactaremos.', 'success');
      this.cerrarFormulario();
    },
    () => {
      this.guardando = false;
      this.presentToast('No se pudo enviar el mensaje. Intenta de nuevo.', 'danger');
    }
  );
}

generarWhatsAppUrl(clave: string): string {
  const mensaje = `Me interesa la propiedad con Clave: ${clave}`;
  return `https://wa.me/+526565792750?text=${encodeURIComponent(mensaje)}`;
}
```

**Cómo funciona:**

- **Formulario de contacto:** al pulsar "Contactar" en una propiedad, se abre una ventana con la **clave de la propiedad ya escrita**. El nombre y el teléfono son obligatorios.
- **`enviarMensaje()`** une el mensaje del cliente con los datos de la propiedad (clave, colonia y ciudad) y lo guarda como **lead** con `POST /api/leads`. Ese lead se guarda en la tabla `leads`, **compartida con el CRM** de la empresa, así que el equipo de ventas lo ve de inmediato en su sistema.
- La variable `guardando` desactiva el botón mientras se envía, para evitar envíos dobles.
- **WhatsApp:** `generarWhatsAppUrl()` crea un enlace `wa.me` con un mensaje ya escrito que incluye la clave. `encodeURIComponent` convierte los espacios y caracteres especiales para que el enlace funcione.

---

## 6. Alta y edición de propiedades

### 6.1 Agregar

**Archivo:** `src/app/agregar/agregar.page.ts`

```ts
Npropiedad: any = {
  status: 'disponible',
  category: 'remate',
  businessLine: 'remate',
  acquisitionStage: 'sin_proceso',
  isFeatured: false,
};

agregarPropiedad() {
  if (!this.Npropiedad.title || this.Npropiedad.title.trim() === '') {
    this.presentToast('El título es obligatorio', 'warning'); return;
  }
  if (!this.Npropiedad.city) { this.presentToast('Selecciona una ciudad', 'warning'); return; }
  if (!this.Npropiedad.type) { this.presentToast('Selecciona el tipo de inmueble', 'warning'); return; }

  this.servicioBackendService.agregarPropiedad(this.Npropiedad).subscribe(
    (response: any) => {
      this.presentToast('Propiedad agregada — ahora agrega las fotos', 'success');
      this.router.navigate(['/editar', response.code]);   // sigue en la galería
    },
    (error) => {
      const mensaje = error?.error?.mensaje || 'Error al agregar la propiedad';
      this.presentToast(mensaje, 'danger');
    }
  );
}
```

### 6.2 Editar

**Archivo:** `src/app/editar/editar.page.ts`

```ts
ngOnInit() {
  const clave = this.route.snapshot.paramMap.get('clave');
  if (clave) {
    this.clave = clave;
    this.obtenerPropiedad(clave);
  }
}

async Actualizar() {
  if (!this.propiedad.title || !this.propiedad.city || !this.propiedad.type) {
    this.presentToast('Completa título, ciudad y tipo antes de guardar', 'warning');
    return;
  }
  // muestra "Guardando cambios..." ...
  this.servicioBackendService.actualizarPropiedad(this.propiedad).subscribe(
    async () => {
      this.presentToast('Propiedad actualizada con éxito!', 'success');
      this.router.navigateByUrl('/administrar', { replaceUrl: true });
    },
    async (error) => {
      const mensaje = error?.error?.message || 'Error al actualizar la propiedad. Inténtalo nuevamente.';
      this.presentToast(mensaje, 'danger');
    }
  );
}
```

**Cómo funciona:**

- **Agregar:** el formulario empieza con valores por defecto (disponible, remate, sin proceso) y valida los campos obligatorios: **título, ciudad y tipo**. Si todo está bien, envía la propiedad al servidor.
- Las imágenes necesitan que la propiedad ya exista en la base de datos. Por eso, después de crearla, la app **lleva automáticamente a la pantalla Editar** de esa propiedad para subir las fotos.
- **Editar:** lee la clave de la URL (`/editar/:clave`), descarga los datos de la propiedad, vuelve a validar los campos obligatorios y guarda los cambios con `PUT`. Al terminar regresa a **Administrar**. Usa `replaceUrl` para que el botón "atrás" no vuelva al formulario.
- Si el servidor rechaza la operación, por ejemplo por falta de permisos, se muestra el mensaje de error que envía.

---

## 7. Galería de imágenes

**Archivos:** `src/app/servicio-backend.service.ts` y `src/app/editar/editar.page.ts`

```ts
// Servicio
subirImagenes(clave: string, files: File[]): Observable<any> {
  const formData = new FormData();
  files.forEach(file => formData.append('images', file, file.name));
  return this.http.post<any>(`${this.apiUrl}/${clave}/images`, formData, { headers: this.getHeaders() });
}
eliminarImagen(clave: string, imageId: number) { /* DELETE .../images/:id */ }
marcarImagenPortada(clave: string, imageId: number) { /* PUT .../images/:id/cover */ }
reordenarImagenes(clave: string, imageIds: number[]) { /* PUT .../images/reorder */ }

// Pantalla Editar
onFilesSelected(event: any) {
  const files: File[] = Array.from(event.target.files || []);
  if (files.length === 0) return;

  this.servicioBackendService.subirImagenes(this.clave, files).subscribe({
    next: (response: any) => {
      this.presentToast(response.mensaje || 'Fotos subidas correctamente', 'success');
      this.obtenerPropiedad(this.clave);   // refresca la galería
      event.target.value = '';
    },
    error: (error) => this.presentToast(error?.error?.mensaje || 'Error al subir las fotos', 'danger')
  });
}

eliminarImagen(imageId: number) {
  if (!confirm('¿Quieres eliminar esta foto?')) return;
  this.servicioBackendService.eliminarImagen(this.clave, imageId).subscribe({
    next: () => {
      this.propiedad.images = this.propiedad.images.filter((img: any) => img.id !== imageId);
    },
    // ...
  });
}

marcarPortada(imageId: number) {
  this.servicioBackendService.marcarImagenPortada(this.clave, imageId).subscribe({
    next: () => {
      this.propiedad.images.forEach((img: any) => img.isCover = (img.id === imageId));
    },
    // ...
  });
}
```

**Cómo funciona:**

- **Subir:** se pueden elegir varias fotos a la vez. Se envían juntas en un `FormData` (formato de formulario con archivos), y el servidor las guarda en **Cloudinary** y las asocia a la propiedad.
- **Eliminar:** pide confirmación y, si el servidor la borra, la quita de la galería en pantalla sin recargar.
- **Portada:** marca una foto como principal. En pantalla, solo esa queda con `isCover = true` y las demás pasan a `false`.
- Estas acciones se aplican **al instante**; no hace falta pulsar "Guardar" en el formulario.

---

## 8. Ficha técnica en PDF

**Archivo:** `src/app/ficha-tecnica/ficha-tecnica.page.ts`

### 8.1 Preparación de los datos

```ts
// "GENERAL J.L. MONTERDE" -> "General J.L. Monterde"
function presentable(texto: string | null | undefined): string {
  const limpio = (texto || '').trim();
  if (limpio !== limpio.toUpperCase()) return limpio;
  return limpio
    .toLowerCase()
    .replace(/(^|[\s.\-(/])([a-záéíóúñü])/g, (_, antes, letra) => antes + letra.toUpperCase())
    .replace(/ (De|Del|La|Las|Los|Y)(?= )/g, (palabra) => palabra.toLowerCase());
}

private prepararFicha(p: any) {
  // Fotos: portada primero y luego según su orden
  this.galeria = [...(p.images || [])]
    .sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.order - b.order)
    .map(imagen => imagen.url);

  const monto = Number(limpiarPrecio(p.price));
  this.precio = monto > 0 ? `$${formatearPrecio(p.price)}` : 'A consultar';

  const credito = p.businessLine === 'credito' || p.category === 'credito';
  const renta   = p.category === 'renta' || p.businessLine === 'renta';
  const remate  = p.category === 'remate' && !credito;
  const soloContado = remate || p.businessLine === 'contado';   // en remates no hay crédito

  const metros = (valor: any) => Number(valor) > 0 ? `${Number(valor).toLocaleString('en-US')} m²` : '';
  this.datos = [
    { nombre: 'Tipo de inmueble', valor: typeLabel(p.type) },
    { nombre: 'Terreno',          valor: metros(p.terrainMeters) },
    { nombre: 'Construcción',     valor: metros(p.constructionMeters) },
    { nombre: 'Recámaras',        valor: p.bedrooms ? String(p.bedrooms) : '' },
    { nombre: 'Baños',            valor: p.bathrooms ? String(p.bathrooms) : '' },
    { nombre: 'Pago',             valor: soloContado ? 'Solo contado, sin créditos' : '' },
    { nombre: 'Legal',            valor: remate ? 'Cesión de derechos' : '' },
    // ...
  ].filter(dato => dato.valor);   // solo se muestran los datos que existen

  // La descripción se recorta a 700 caracteres para que quepa en una hoja
  let descripcion = (p.description || '').trim();
  if (descripcion.length > 700) {
    descripcion = descripcion.slice(0, 700).replace(/\s+\S*$/, '') + '…';
  }
  this.parrafos = descripcion.split(/\n+/).map((t: string) => t.trim()).filter(Boolean);
}
```

### 8.2 Plano opcional

```ts
elegirPlano(url: string) {
  this.plano = this.plano === url ? '' : url;   // tomar una foto de la galería como plano
}

subirPlano(evento: Event) {
  const archivo = (evento.target as HTMLInputElement).files?.[0];
  if (!archivo) return;
  const lector = new FileReader();
  lector.onload = () => this.plano = String(lector.result);   // imagen local en Base64
  lector.readAsDataURL(archivo);
}
```

### 8.3 Generación y descarga del PDF

```ts
const ANCHO_HOJA = 816;   // tamaño carta a 96 dpi

async downloadPDF() {
  if (!this.hoja) return;
  this.isLoading = true;

  // Copia fuera de pantalla a tamaño real
  const lienzo = document.createElement('div');
  lienzo.style.cssText = `position:fixed;left:-10000px;top:0;width:${ANCHO_HOJA}px`;
  const copia = this.hoja.nativeElement.cloneNode(true) as HTMLElement;
  lienzo.appendChild(copia);
  document.body.appendChild(lienzo);

  try {
    await document.fonts.ready;
    const canvas = await html2canvas(copia, {
      scale: 2.5, useCORS: true, logging: false, backgroundColor: '#ffffff',
    });
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 215.9, 279.4);
    pdf.save(`Ficha_Tecnica_${this.clave}.pdf`);
  } catch (error) {
    alert('No se pudo generar el PDF. Intenta de nuevo.');
  } finally {
    lienzo.remove();
    this.isLoading = false;
  }
}

@HostListener('window:resize')
ajustarEscala() {
  const ancho = this.visor?.nativeElement.clientWidth;
  if (ancho) this.escala = Math.min(1, (ancho - 24) / ANCHO_HOJA);
}
```

**Cómo funciona:**

1. **Carga de datos:** lee la clave de la URL y descarga la propiedad.
2. **`prepararFicha()`** convierte los datos de la base de datos en texto listo para imprimir:
   - ordena las fotos con la **portada primero**;
   - convierte los textos guardados en MAYÚSCULAS a formato de título con `presentable()`, dejando en minúscula palabras como "de", "la" o "y";
   - muestra el precio con separador de miles, o **"A consultar"** si no tiene precio;
   - según el tipo de venta, añade notas como **"Solo contado, sin créditos"** o **"Cesión de derechos"** en los remates;
   - **oculta los datos vacíos** para que la ficha no tenga renglones en blanco;
   - recorta la descripción a 700 caracteres, sin cortar palabras, para que todo quepa en **una sola hoja**.
3. **Plano opcional:** quien genera la ficha (cualquier usuario con sesión) puede elegir una foto de la galería como plano o subir una imagen desde su equipo. El plano no se guarda en la base de datos; solo se usa en este PDF.
4. **`downloadPDF()`:**
   - hace una **copia invisible** de la hoja a su tamaño real (816 px de ancho), para que el PDF salga igual en celular y en computadora;
   - espera a que carguen las fuentes;
   - **html2canvas** toma una "fotografía" de esa copia a 2.5 veces la resolución, para que se vea nítida;
   - **jsPDF** coloca esa imagen en una hoja **tamaño carta** (215.9 × 279.4 mm) y descarga el archivo `Ficha_Tecnica_<clave>.pdf`;
   - al final elimina la copia invisible, aunque haya ocurrido un error.
5. **`ajustarEscala()`** reduce la vista previa en pantallas angostas para que la hoja quepa completa.

> html2canvas no soporta algunas propiedades CSS, como `object-fit`. Por eso las fotos de la ficha se colocan como imágenes de fondo (`fondo(url)`).

---

## 9. Utilidades

### 9.1 Precios

**Archivo:** `src/app/utils/precio.util.ts`

```ts
export function limpiarPrecio(valor: string | number | null | undefined): string {
  if (valor === null || valor === undefined) return '';
  return String(valor).replace(/[^0-9.]/g, '');
}

export function formatearPrecio(valor: string | number | null | undefined): string {
  const limpio = limpiarPrecio(valor);
  if (limpio === '') return '0';
  const numero = Number(limpio);
  if (isNaN(numero)) return '0';
  return numero.toLocaleString('en-US');
}
```

**Cómo funciona:** algunos precios se guardaron como texto con comas (por ejemplo `"2,700,000"`), que no se puede convertir directamente a número. `limpiarPrecio()` deja solo los dígitos y el punto decimal, para poder comparar o guardar el valor. `formatearPrecio()` limpia el valor y le vuelve a poner el separador de miles para mostrarlo: `2700000` → `"2,700,000"`.

### 9.2 Etiquetas legibles

**Archivo:** `src/app/utils/propiedad-labels.util.ts`

```ts
const CITY_LABELS: Record<string, string> = {
  juarez: 'Ciudad Juárez',
  chihuahua: 'Chihuahua',
  queretaro: 'Querétaro',
};
// TYPE_LABELS, CATEGORY_LABELS, BUSINESS_LINE_LABELS, STATUS_LABELS ...

const traducir = (mapa: Record<string, string>, valor: string | null | undefined): string =>
  (valor && mapa[valor]) || valor || '';

export const cityLabel = (valor: string | null | undefined) => traducir(CITY_LABELS, valor);

export const imagenPortada = (images: any[] | null | undefined): string | null => {
  if (!images || images.length === 0) return null;
  const portada = images.find((img) => img.isCover);
  return (portada || images[0]).url;
};
```

**Cómo funciona:** la base de datos guarda valores internos como `juarez` o `casa`. Estas funciones los **traducen a texto legible** ("Ciudad Juárez", "Casa"). Si un valor no está en el mapa, se muestra tal cual. Las listas de los filtros se generan a partir de estos mismos mapas, así que los valores no se repiten en varios lugares. `imagenPortada()` devuelve la foto marcada como portada o, si no hay ninguna, la primera.

### 9.3 WhatsApp

**Archivo:** `src/app/utils/whatsapp.util.ts`

```ts
export const WHATSAPP_NUMBER = '526565792750';

export function abrirWhatsApp(mensaje: string, numero: string = WHATSAPP_NUMBER): void {
  const encodedMessage = encodeURIComponent(mensaje);
  window.open(`https://wa.me/${numero}?text=${encodedMessage}`, '_blank');
}
```

**Cómo funciona:** abre WhatsApp (web o app) en una pestaña nueva con un mensaje ya escrito. Lo usan los botones flotantes de Servicios, Propiedad y Contacto.

