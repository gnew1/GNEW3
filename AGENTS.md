## Miniapps ZIP para PyHub 2.24 Evolution Core (Android)

Al hablar de este formato, diseñar una miniapp, empaquetarla o revisarla, aplicar por defecto esta convención de GNEW. Es un criterio de entrega del proyecto basado en PYHUB_PROGRAM_FORMAT.md. La compatibilidad exacta del importador se comprueba en el dispositivo.

- Entregar un ZIP autocontenido con `index.html` y `pyhub.json` directamente en la raíz, sin carpeta envolvente. Incluir interfaz móvil, icono, scripts, estilos y recursos locales con rutas relativas. Documentar en README la instalación, las funciones que requieren red y las limitaciones sin conexión.
- Usar un identificador estable entre versiones. Ejemplo de manifiesto para una app que usa Python y archivos, adaptando campos y permisos al caso real:

```json
{
  "id": "org.gnew.ejemplo",
  "name": "Ejemplo",
  "version": "1.0.0",
  "description": "Ejemplo de miniapp",
  "entry": "index.html",
  "icon": "icon.png",
  "category": "Productividad",
  "permissions": ["python", "files"],
  "python": {"modules": ["main"], "entry": "main.py"}
}
```

- Python es opcional. Si se usa, incluir el módulo y comprobar el puente con `await PyHub.python.status()`. Para `await PyHub.python.call("main", "run", {x: 25})`, definir `run(data)` en `main.py` y recibir un diccionario. Sin Python, omitir su bloque y permiso. Un ZIP con solo `main.py` y README es un script, no una miniapp completa.
- Detectar capacidades antes de usarlas y mostrar un diagnóstico si faltan. Para persistencia, usar el almacenamiento autorizado de la app (por ejemplo, `PyHub.files.readText` y `writeText`). Respetar el cofre de GNEW para datos sensibles. Solicitar únicamente los permisos necesarios. Mantener fuera del ZIP secretos y datos de usuario.
- Antes de entregar, verificar integridad del ZIP, nombres y rutas, JSON válido, entrada, icono y recursos presentes. Informar por separado de las pruebas estáticas y de la importación, apertura, puente y persistencia tras reiniciar en Android con PyHub 2.24. Indicar lo pendiente si falta prueba real.
