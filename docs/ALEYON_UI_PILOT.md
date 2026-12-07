# Aleyon Workspace — primera iteración visual

Base: rama de auditoría de Windows, commit `243f4180af6370673f8c75e5962ed713a80425bc`.

## Alcance
- Etiquetas reutilizables para instrucción, agente, progreso, respuesta y salida.
- Mensajes de usuario con fondo turquesa suave y borde lateral; respuestas de Codex en superficies separadas; progreso colapsable.
- Paleta oscura azul grisácea, mayor contraste, y tema claro conservado.
- Catálogo de idioma español con detección del idioma del navegador y selector manual. Algunos textos heredados fuera del catálogo aún pueden aparecer en otros idiomas.
- Marca Aleyon Workspace en la barra lateral.
- No se agregaron dependencias ni se reemplazaron el motor, la navegación virtualizada o la agrupación de eventos.

## Validación pendiente
Ejecutar `npm ci`, `npm test`, `npm exec -- tsc --noEmit` y `npm run build` en Windows. Usar primero `/showcase` con los datos ficticios del original. Verificar tema claro/oscuro, scroll, historial, mensajes largos, copia, teclado, archivos adjuntos, configuraciones y rendimiento en la laptop. Comparar memoria y CPU con CLI y Desktop.

Consultar [la auditoría de Windows](./ALEYON_WINDOWS_AUDIT.md) para el arranque con contraseña HTTP local. No exponer a la red ni activar ejecución elevada. El piloto sigue restringiendo escalamiento a la política `never`; se necesita implementar aprobación humana antes de reemplazar el flujo CLI de pruebas remotas. No integrar en master sin autorización.
