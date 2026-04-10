# PRD

## Problema original
RECURSOS PARA INSTITUCIONES EDUCATIVAS

## Decisiones de arquitectura
- Frontend en React con rutas para Inicio, Catálogo, Novedades, Contacto y Donaciones.
- Backend en FastAPI con catálogo de recursos, endpoint de descarga y formulario de contacto.
- Descargas servidas desde `/api/resources/{slug}/download` con nombre de archivo compatible UTF-8.
- Donaciones conectadas por enlace directo a WhatsApp con mensaje prellenado al número del asesor.
- Preparación para siguiente fase: autenticación previa a descarga, panel administrador y registro en Google Sheets.

## Implementado
- Portal institucional con diseño profesional, navegación completa y catálogo filtrable.
- Página de Donaciones con texto institucional profesional sobre ONG Zitro Internacional.
- Formulario de donación con nombre, teléfono, monto y país, conectado a WhatsApp.
- Aviso opcional antes de descargar con opción de apoyar por WhatsApp o continuar descarga.
- Mejora en descargas: señal visual de “Descarga iniciada” y encabezado de archivo corregido.

## Backlog priorizado
### P0
- Implementar registro/login previo a descarga con contraseña basada en teléfono.
- Crear panel administrador para subir/reemplazar archivos reales.
- Conectar usuarios, descargas y contactos a Google Sheets con credenciales del cliente.
- Configurar administradores múltiples con usuario y contraseña.

### P1
- Crear categorías editables desde el panel administrador.
- Guardar y visualizar historial de descargas y usuarios en el admin.
- Añadir validaciones y estados de éxito/error más ricos en formularios.

### P2
- Añadir historias de impacto, métricas de donación y contenido institucional ampliado.
- Mejorar búsqueda avanzada por tipo de archivo, perfil y categoría dinámica.

## Próximas tareas
1. Recibir Google Client ID, Google Client Secret y Spreadsheet ID.
2. Recibir lista final de administradores.
3. Implementar autenticación de usuarios antes de descargar.
4. Implementar panel de administración de archivos y categorías.
