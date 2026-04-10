# PRD

## Problema original
RECURSOS PARA INSTITUCIONES EDUCATIVAS

## Decisiones de arquitectura
- Frontend en React con rutas públicas para Inicio, Catálogo, Novedades, Contacto, Donaciones y Recursos para iglesias cristianas.
- Logo Zitro convertido desde TIFF a PNG para uso principal en el sitio público.
- Backend en FastAPI con MongoDB para usuarios, administradores, recursos, categorías, descargas y contactos.
- Descarga protegida por autenticación: el usuario se registra con nombre, correo, institución y teléfono; su contraseña es su número telefónico.
- Panel administrador con autenticación propia, gestión de recursos, carga/reemplazo de archivos reales, creación de categorías y vistas de usuarios/descargas/contactos.
- Recursos multimedia compatibles con reproducción en línea mediante endpoint de stream y descarga autenticada.
- Google Sheets conectado mediante Apps Script webhook real para sincronizar usuarios, descargas y contactos.

## Implementado
- Portal público completo con catálogo filtrable, descargas, novedades, contacto y donaciones.
- Aviso opcional antes de descargar con acceso a donaciones por WhatsApp.
- Página Donaciones con texto institucional profesional y envío directo al asesor por WhatsApp.
- Autenticación de usuarios antes de descargar y registro de descargas en la base de datos.
- Panel administrador funcional con overview, creación de categorías, creación/edición de recursos y carga de archivos reales.
- Soporte para documentos, videos, canciones y podcasts; estos medios pueden reproducirse y descargarse.
- Nueva pestaña externa “Qué es Método Zitro” apuntando a yenniferortiz.com.
- Nueva página interna “Recursos para iglesias cristianas” con base visual, espacio para contenido futuro y catálogo inicial.
- Sincronización real a Google Sheets vía Apps Script para usuarios, contactos y descargas; el panel ya muestra estado conectado.

## Backlog priorizado
### P0
- Permitir cambiar credenciales del administrador temporal desde el panel.
- Añadir gestión de múltiples administradores desde interfaz.
- Hardening de sincronización: reintentos o cola para fallos transitorios del webhook.

### P1
- Editar/eliminar categorías desde el panel.
- Añadir filtros avanzados y búsqueda dentro del panel administrador.
- Mostrar historial de actividad del administrador y estados de sincronización.
- Cargar más contenidos específicos para iglesias cristianas cuando el cliente los comparta.

### P2
- Modularizar backend en archivos más pequeños.
- Añadir métricas visuales de impacto, conversiones de donación y reportes exportables.
- Mejorar la librería multimedia con carátulas, listas y agrupación por tipo.

## Próximas tareas
1. Reemplazar credenciales temporales del admin por las definitivas del cliente.
2. Añadir múltiples administradores administrables desde la interfaz.
3. Implementar reintentos o registro de fallos para el webhook de Google Sheets.
4. Cargar textos y recursos finales para la sección de iglesias cristianas.


## Actualización reciente
- Se reemplazó el administrador temporal por administradores definitivos: ALEX, PABLO y ADMIN.
- El panel ahora permite crear y eliminar administradores desde la interfaz.
- La sincronización con Google Sheets ahora reintenta hasta 5 veces y registra eventos visibles en la pestaña de sincronización.

- Se actualizó el orden del menú principal y se renombraron las pestañas a: Inicio, Para colegios, Para iglesias cristianas, Qué es Método Zitro?, Donaciones, Contacto y Novedades.

- El menú principal se refinó visualmente en dos filas equilibradas, con botones más grandes, estilo cercano a la referencia, estado activo con borde marcado, botón Admin discreto y botón Solicitar información destacado.

- Se afinó el encabezado con logo más grande, subtítulo “Área educativa” más institucional y un título “Portal institucional” más alto y condensado, alineado a la izquierda como en la referencia.

- Se integraron imágenes reales del cliente en la sección “Para colegios”, usándolas en banner principal, tarjetas y galería institucional.
- El encabezado “Portal institucional” dejó de quedar inmóvil y ahora sube y baja con la página para no tapar la lectura.
- Se integraron imágenes propias del cliente en la sección “Para iglesias cristianas”, incluyendo banner principal, retrato institucional, imagen inspiracional y material visual del método.
