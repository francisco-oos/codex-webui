# Aleyon Workspace — auditoría inicial de Windows

Rama: `audit/windows-compatibility`. Base: `2442a01d02db52696f4d5a91860f6f334386f2c4`.
Estado: piloto de seguridad; no es una versión de producción.

## Hallazgos
- El original escucha en loopback y valida Host/Origin/Fetch Metadata para API, pero no autentica al usuario local. Windows comparte la interfaz loopback entre usuarios; el navegador del perfil principal puede alcanzar el servidor secundario.
- La ruta de ejecución original configura `approvalsReviewer: "auto_review"`. No es una aprobación humana explícita. No se deben conceder permisos adicionales automáticamente en nuestro entorno.
- El proceso App Server depende de la conexión HTTP; al desconectar/cerrar la pestaña puede finalizar. No equivale a las tareas persistentes de la CLI.
- El backend lee el historial de CODEX_HOME y el selector de directorio tiene acceso según los permisos del proceso. No es una frontera adicional de sistema de archivos.
- El proyecto resuelve Codex sin shell en Windows y reutiliza el historial de Codex. Falta comprobar la versión 0.174.0 y el PATH heredado en un equipo Windows real.
- No se ha validado toda la superficie de plugins/MCP, adjuntos, enlaces simbólicos, sesiones concurrentes ni dependencias.

## Cambios del piloto
1. Autenticación HTTP Basic adicional, local, con usuario fijo `aleyon` y secreto aleatorio de 64 caracteres hexadecimales por arranque. Falla cerrado si falta el secreto. No usar la contraseña de Windows ni la de OpenAI.
2. Mantener las comprobaciones de Host/Origin/Fetch Metadata/JSON existentes en API. No exponer a LAN/Tailscale, no usar proxy público, no abrir puertos de firewall.
3. Prohibir `danger-full-access` y toda política de escalamiento; permitir `read-only` o `workspace-write` con `never`. Eliminar el revisor automático. Terminar ante solicitudes RPC no soportadas. Hasta desarrollar una UI de aprobación manual, usar Codex CLI oficial para las pruebas que requieran red o permisos adicionales.
4. No reenviar el secreto HTTP local al proceso Codex por el entorno. Esta contraseña no sustituye la separación de usuarios de Windows. Un proceso malicioso con los mismos privilegios que el servidor podría acceder a sus recursos.

## Instalación y validación (ejecutar como Entorno02, no administrador)
Clonar únicamente esta rama en el Workspace privado:
```powershell
Set-Location "$env:USERPROFILE\Workspace"
git clone --single-branch --branch audit/windows-compatibility https://github.com/francisco-oos/codex-webui.git
Set-Location codex-webui
node --version
codex.cmd --version
npm.cmd ci
npm.cmd test
npm.cmd exec -- tsc --noEmit
npm.cmd run build
```
Si falta el ejecutable de Codex, revisar el PATH del perfil antes de instalar otra copia. No copiar credenciales. No ejecutar el servidor elevado.

## Arranque local del piloto
Generar un secreto nuevo en la terminal de Entorno02 y usarlo solo para la ventana de autenticación del navegador:
```powershell
$env:ALEYON_LOCAL_PASSWORD = (node -e "console.log(require('crypto').randomBytes(32).toString('hex'))").Trim()
Write-Host "Usuario web local: aleyon"
Write-Host "Password web temporal: $env:ALEYON_LOCAL_PASSWORD"
npm.cmd start -- --port 3062
```
Abrir manualmente http://127.0.0.1:3062/showcase en el navegador. Empezar exclusivamente con datos ficticios. No incluir el secreto en Git, archivos de proyecto, capturas o conversaciones. No habilitar acceso remoto. Cerrar el servidor y su terminal al terminar. Cambiar el secreto al reiniciar.

## Criterios de aceptación antes del uso real
- Sin secreto configurado: 503; sin credencial válida: 401; con Host no local o API cross-origin: 403.
- Confirmar desde el perfil principal y otro proceso local que no se puede leer historial ni iniciar una tarea sin autenticación.
- Probar /showcase, modo oscuro, historial sintético, Markdown y separación de mensajes.
- Verificar que solicitudes de acceso total o escalamiento se rechazan en el backend, incluso si se falsifica el cuerpo HTTP.
- Verificar sesión y CODEX_HOME propios; no transferir credenciales ni compartir cuentas.
- En un repositorio de prueba, probar lectura, escritura y comandos; comprobar que no se concede red ni permisos elevados sin autorización.
- Medir RAM privada y CPU de Node, Codex y la pestaña del navegador; comparar con CLI y Desktop bajo la misma tarea.
- Verificar compilación, suite completa, compatibilidad de App Server y persistencia de tareas. La desconexión actualmente es un bloqueo para el futuro clúster.

## Siguientes ramas
- `feat/aleyon-ui`: prototipo visual con datos ficticios, componentes reutilizables, accesibilidad, español y contrastes.
- `feat/manual-approvals`: solicitudes explícitas con decisión humana, correlación, expiración y denegación segura.
- `feat/distributed-workspace`: inventario, reservas, SSH y persistencia de tareas; no publicar el servidor actual en la red.

No integrar en master ni desplegar hasta validar físicamente y recibir autorización.
