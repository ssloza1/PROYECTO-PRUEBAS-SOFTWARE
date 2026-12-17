# Informe para presentación: pruebas unitarias del Sistema de Ventas

## 1. Propósito del documento

Este informe explica, de forma detallada y preparada para una presentación,
cómo se diseñaron y ejecutan las pruebas unitarias del proyecto
`PROYECTO-PRUEBAS-SOFTWARE`.

Para cada suite se indica:

- por qué se elaboró;
- qué comportamiento busca probar;
- qué función, clase o módulo se aplica;
- de qué archivo de producción proviene;
- dónde está ubicado el archivo de prueba;
- qué técnica de prueba se utiliza;
- qué dependencias se simulan;
- qué resultado se espera.

## 2. Ubicación de los elementos

La aplicación y sus pruebas están organizadas así:

```text
PROYECTO-PRUEBAS-SOFTWARE/
├── src/                         # Código de producción
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   └── utils/
├── tests/
│   ├── api/                     # Pruebas con Supertest
│   ├── integration/             # Pruebas de integración
│   ├── mocks/                   # Mocks reutilizables
│   └── unit/                    # Pruebas unitarias
└── docs/                        # Documentación
```

Las pruebas unitarias están en:

```text
tests/unit/
```

El código que se prueba está principalmente en:

```text
src/utils/
src/services/
src/repositories/
src/config/
src/middlewares/
```

## 3. ¿Por qué se elaboraron estas pruebas?

Las pruebas unitarias se elaboraron para verificar las reglas de negocio antes
de conectar la aplicación con PostgreSQL, Supabase o un servidor HTTP real.
Una unidad puede ser una función, un método de una clase o un módulo pequeño.

Los objetivos son:

1. Detectar errores de validación antes de que lleguen a la base de datos.
2. Comprobar los cálculos de precios, IVA, descuentos y totales.
3. Garantizar que el inventario no quede con cantidades negativas.
4. Verificar que clientes y productos inactivos no puedan utilizarse
   indebidamente.
5. Confirmar que las ventas usen transacciones atómicas.
6. Comprobar que los repositorios formen correctamente el SQL y sus
   parámetros.
7. Probar configuraciones de PostgreSQL y Supabase sin exponer credenciales.
8. Asegurar que los errores se conviertan en respuestas consistentes.
9. Mantener una lista de defectos conocidos como pruebas de regresión.

## 4. Cómo se ejecutan

### 4.1 Instalación

Desde la raíz del repositorio:

```powershell
npm install
```

### 4.2 Ejecutar únicamente las pruebas unitarias

```powershell
npm run test:unit
```

Este script ejecuta:

```text
jest tests/unit --runInBand
```

`tests/unit` limita la ejecución a la carpeta unitaria. La opción
`--runInBand` obliga a Jest a ejecutar las suites en un solo proceso, lo que
evita interferencias entre mocks, variables de entorno y datos simulados.

### 4.3 Ejecutar todas las pruebas no integrales

```powershell
npm test
```

Este comando ejecuta las pruebas unitarias y de API, pero excluye:

```text
tests/integration
```

### 4.4 Ejecutar cobertura

```powershell
npm run test:coverage
```

El script actual equivale a:

```text
jest tests/unit --coverage --runInBand
```

Jest genera informes `text`, `text-summary`, `lcov` y `html`. Los archivos
generados se guardan en:

```text
coverage/
coverage/lcov-report/
```

### 4.5 Ejecutar una suite específica

```powershell
npx jest tests/unit/calculos.test.js --runInBand
npx jest tests/unit/ventaService.test.js --runInBand
```

### 4.6 Ejecutar un caso específico por nombre

```powershell
npx jest tests/unit/calculos.test.js \
  -t "CP-CALC-001" \
  --runInBand
```

En PowerShell también puede escribirse en una sola línea:

```powershell
npx jest tests/unit/calculos.test.js -t "CP-CALC-001" --runInBand
```

## 5. Orden de ejecución

### 5.1 Orden del comando

Cuando se ejecuta `npm run test:unit`, el flujo es:

1. `npm` lee el script `test:unit` de `package.json`.
2. Jest busca archivos que coincidan con el patrón de pruebas dentro de
   `tests/unit`.
3. Jest carga cada archivo y registra sus bloques `describe` y `test`.
4. Se ejecutan los `beforeEach` o `beforeAll` definidos por cada suite.
5. Se ejecutan los casos `test` en el orden en que están declarados dentro de
   cada archivo.
6. Jest muestra el resultado de cada suite y el resumen final.

La configuración usa `--runInBand`; por eso las suites no se ejecutan en
paralelo. Esto es importante porque varias pruebas modifican mocks, variables
de entorno o estados simulados.

### 5.2 Orden entre archivos

Jest descubre los archivos automáticamente. El orden exacto entre archivos no
debe considerarse una regla de negocio: puede cambiar según el sistema
operativo, la versión de Jest o el patrón de búsqueda.

Para una presentación se puede explicar el flujo lógico recomendado así:

1. **Funciones puras:** cálculos y validadores.
2. **Servicios:** reglas de clientes, productos, catálogos y ventas.
3. **Repositorios:** consultas SQL y parámetros.
4. **Configuración:** PostgreSQL y Supabase.
5. **Middleware:** traducción de errores.
6. **Defectos conocidos:** comportamientos pendientes documentados.

Ese orden es pedagógico. El orden real lo decide Jest al descubrir los
archivos; dentro de cada archivo sí se conserva el orden de declaración.

### 5.3 Conteo de suites y casos

La carpeta `tests/unit` contiene 14 suites:

| Archivo | Casos declarados | Unidad principal |
|---|---:|---|
| `calculos.test.js` | 27 | Funciones comerciales |
| `catalogoService.test.js` | 9 | `CatalogoService` |
| `clienteService.test.js` | 17 | `ClienteService` |
| `config.db.test.js` | 10 | Pool PostgreSQL |
| `config.supabase.test.js` | 4 | Cliente Supabase |
| `controllers.test.js` | 16 | Controladores HTTP |
| `defectos-conocidos.test.js` | 7 | Defectos documentados |
| `errorHandler.test.js` | 8 | Middleware de errores |
| `productoService.ampliado.test.js` | 15 | Casos avanzados de productos |
| `productoService.test.js` | 9 | Reglas básicas de productos |
| `repositories.test.js` | 31 | Repositorios SQL |
| `validadores.test.js` | 16 | Validadores de entrada |
| `ventaService.ampliado.test.js` | 15 | Casos avanzados de ventas |
| `ventaService.test.js` | 14 | Reglas básicas de ventas |
| **Total de bloques `test`** | **198** | **14 suites** |

El conteo de 198 corresponde a los bloques `test(...)`, `test.each(...)` y
`test.failing(...)` declarados en los archivos. Los casos parametrizados con
`test.each(...)` se ejecutan varias veces; por eso la ejecución real reportó
**239 pruebas ejecutadas**, además de que cada caso puede agrupar varias
comprobaciones `expect(...)`.

## 6. Técnicas de prueba utilizadas

### 6.1 Partición de equivalencia

Las entradas se separan en grupos que deberían comportarse de forma similar.
Ejemplos:

- cliente activo frente a cliente inactivo;
- producto existente frente a producto inexistente;
- correo válido frente a correo inválido;
- stock suficiente frente a stock insuficiente;
- cédula válida frente a cédula inválida.

### 6.2 Análisis de valores límite

Se prueban los extremos donde suelen aparecer errores:

- cantidad `0`, `1` y valores negativos;
- stock igual a la cantidad solicitada;
- stock mínimo y stock mínimo más uno;
- precio `0` y precio negativo;
- IVA `0`, `100` y valores fuera del rango;
- nombres con longitud mínima y máxima.

### 6.3 Pruebas de excepciones

Se verifica que el método no solo falle, sino que entregue el tipo o mensaje
esperado. Se usan expresiones como:

```javascript
expect(() => funcionInvalida()).toThrow();
await expect(operacion()).rejects.toThrow('mensaje esperado');
```

### 6.4 Mocks y aislamiento

Las pruebas no necesitan una base de datos real. Se reemplazan dependencias
con `jest.fn()`, `mockResolvedValue`, `jest.mock` y repositorios falsos.

El mock reutilizable principal está en:

```text
tests/mocks/dbMock.js
```

Los repositorios en memoria utilizados por las pruebas de API están en:

```text
tests/helpers/fakeRepositories.js
```

### 6.5 Pruebas transaccionales

Las ventas comprueban la secuencia:

```text
BEGIN -> crear cabecera -> crear detalles -> descontar stock -> COMMIT
```

Si un paso falla:

```text
BEGIN -> operación fallida -> ROLLBACK -> release
```

Esto verifica atomicidad: una venta no debe quedar guardada parcialmente.

## 7. Explicación detallada de cada suite

## 7.1 `calculos.test.js`

**Archivo de prueba:**

```text
tests/unit/calculos.test.js
```

**Archivo de origen:**

```text
src/utils/calculos.js
```

**Por qué se elaboró:** los cálculos comerciales son funciones centrales y
deben ser confiables, porque un error afecta subtotales, inventario, IVA,
descuentos y facturación.

**Funciones probadas:**

- `redondear(valor, decimales)`;
- `calcularSubtotal(cantidad, precioUnitario)`;
- `calcularIVA(baseImponible, porcentajeIVA)`;
- `calcularDescuento(subtotal, porcentajeDescuento)`;
- `calcularTotalesVenta(items, opciones)`;
- `evaluarNivelStock(stock, stockMinimo)`;
- `hayStockSuficiente(stockActual, cantidadRequerida)`.

**Qué se busca probar:**

- que los valores monetarios se redondeen a dos decimales;
- que la cantidad sea un entero mayor que cero;
- que el precio pueda ser cero, pero no negativo;
- que IVA y descuento estén entre 0 y 100;
- que no se calculen totales con una lista vacía;
- que el stock se clasifique como `AGOTADO`, `CRITICO` o `NORMAL`;
- que el stock igual a la cantidad solicitada sea suficiente;
- que una cantidad superior al stock sea rechazada.

**Cómo explicarlo en la presentación:** esta es la suite más cercana a una
prueba matemática. No necesita base de datos ni Express: recibe datos y
comprueba el resultado o el error.

## 7.2 `validadores.test.js`

**Archivo de prueba:**

```text
tests/unit/validadores.test.js
```

**Archivo de origen:**

```text
src/utils/validadores.js
```

**Funciones probadas:**

- `validarCedula(cedula)`;
- `validarEmail(email)`;
- `validarTexto(texto, min, max)`;
- `validarNumeroPositivo(valor, permitirCero)`;
- `validarEnteroPositivo(valor, permitirCero)`.

**Qué se busca probar:**

- que una cédula tenga 10 dígitos y pase el algoritmo módulo 10;
- que se rechacen provincias y dígitos verificadores incorrectos;
- que se acepten identificadores controlados `TEST-` usados en pruebas;
- que un correo tenga usuario, `@` y dominio válido;
- que los textos respeten sus límites;
- que los números sean positivos o no negativos según la opción;
- que los enteros no acepten decimales.

**Técnicas:** partición de equivalencia, valores límite y validación de
formatos.

## 7.3 `catalogoService.test.js`

**Archivo de prueba:**

```text
tests/unit/catalogoService.test.js
```

**Archivo de origen:**

```text
src/services/catalogoService.js
```

**Unidad probada:** `CatalogoService`, responsable de categorías y
proveedores.

**Qué se busca probar:**

- que se puedan listar categorías y proveedores;
- que los nombres se normalicen eliminando espacios;
- que una descripción ausente se convierta en `null`;
- que los proveedores se creen con valores por defecto;
- que los correos inválidos sean rechazados;
- que el servicio llame al método correcto del repositorio;
- que los datos transformados lleguen correctamente al repositorio.

**Dependencias simuladas:** repositorio de categorías y proveedores mediante
objetos con funciones Jest.

## 7.4 `clienteService.test.js`

**Archivo de prueba:**

```text
tests/unit/clienteService.test.js
```

**Archivo de origen:**

```text
src/services/clienteService.js
```

**Unidad probada:** `ClienteService`.

**Qué se busca probar:**

- listar clientes con filtros;
- registrar clientes válidos;
- normalizar nombre, correo y espacios;
- aceptar nombres en los límites permitidos;
- rechazar cédulas duplicadas;
- actualizar clientes existentes;
- pasar correos en minúsculas;
- rechazar identificadores inválidos;
- rechazar clientes inexistentes;
- realizar desactivación lógica.

**Por qué es importante:** el cliente es una entidad relacionada con ventas.
Si se aceptan datos inválidos o duplicados, las ventas y los reportes quedan
inconsistentes.

## 7.5 `productoService.test.js`

**Archivo de prueba:**

```text
tests/unit/productoService.test.js
```

**Archivo de origen:**

```text
src/services/productoService.js
```

**Qué se busca probar:**

- registrar productos con datos válidos;
- rechazar precio negativo;
- rechazar stock negativo;
- verificar que categoría y proveedor existan;
- calcular el nivel de stock al listar;
- actualizar productos;
- desactivar productos;
- rechazar productos inexistentes.

**Relación con otras funciones:** el servicio usa los validadores de
`src/utils/validadores.js` y la función `evaluarNivelStock` de
`src/utils/calculos.js`.

## 7.6 `productoService.ampliado.test.js`

**Archivo de prueba:**

```text
tests/unit/productoService.ampliado.test.js
```

**Archivo de origen:**

```text
src/services/productoService.js
```

**Por qué existe además de la suite básica:** la suite básica verifica el flujo
principal; la suite ampliada recorre ramas y combinaciones adicionales.

**Qué se busca probar:**

- límites de precio, stock y stock mínimo;
- campos obligatorios;
- actualizaciones parciales;
- normalización de valores;
- errores de categoría o proveedor inexistente;
- consultas con filtros;
- operaciones sobre productos inactivos o inexistentes.

Esta separación permite explicar en la presentación la diferencia entre
pruebas de flujo normal y pruebas de robustez.

## 7.7 `ventaService.test.js`

**Archivo de prueba:**

```text
tests/unit/ventaService.test.js
```

**Archivo de origen:**

```text
src/services/ventaService.js
```

**Unidad probada:** `VentaService`, que concentra la lógica de registrar y
anular ventas.

**Funciones y métodos involucrados:**

- `registrarVenta(payload)`;
- `obtenerPorId(id)`;
- `anularVenta(idVenta)`;
- `_validarClienteYPayload(payload)`;
- `_validarDuplicados(items)`;
- `_validarYProcesarProducto(item)`;
- `_obtenerItemsProcesados(items)`;
- `_ejecutarTransaccionVenta(...)`.

**Qué se busca probar:**

- venta válida con cliente activo;
- rechazo de cliente inactivo;
- rechazo de cliente inexistente;
- rechazo de lista de productos vacía;
- rechazo de productos duplicados;
- rechazo de producto inexistente;
- rechazo de producto inactivo;
- rechazo de cantidad cero, negativa o decimal;
- rechazo de stock insuficiente;
- cálculo de totales;
- ejecución de `BEGIN` y `COMMIT`;
- liberación del cliente transaccional;
- anulación de ventas;
- rechazo de una venta ya anulada.

**Flujo esperado de una venta:**

```text
1. Validar payload y cliente.
2. Validar duplicados.
3. Validar cada producto.
4. Calcular totales.
5. Abrir cliente de base de datos.
6. Ejecutar BEGIN.
7. Crear cabecera y detalles.
8. Descontar stock.
9. Ejecutar COMMIT.
10. Liberar cliente.
```

## 7.8 `ventaService.ampliado.test.js`

**Archivo de prueba:**

```text
tests/unit/ventaService.ampliado.test.js
```

**Archivo de origen:**

```text
src/services/ventaService.js
```

**Qué se busca probar:**

- listado de ventas con filtros;
- búsqueda de venta por identificador;
- rechazo de venta inexistente;
- producto inexistente o inactivo;
- cálculo combinado de IVA y descuento;
- `ROLLBACK` cuando no se puede descontar el stock;
- `ROLLBACK` cuando falla la reposición durante una anulación;
- liberación del cliente después de un error;
- consistencia del estado de la venta.

**Por qué es importante:** una venta modifica varias entidades. La suite
ampliada demuestra que el sistema no deja una cabecera creada si falla el
detalle o el inventario.

## 7.9 `repositories.test.js`

**Archivo de prueba:**

```text
tests/unit/repositories.test.js
```

**Archivos de origen:**

```text
src/repositories/catalogoRepository.js
src/repositories/clienteRepository.js
src/repositories/productoRepository.js
src/repositories/ventaRepository.js
```

**Qué se busca probar:**

- nombre correcto de tablas;
- columnas seleccionadas;
- filtros aplicados;
- orden de resultados;
- valores por defecto;
- orden exacto de parámetros;
- retorno `null` cuando no hay registros;
- uso de `db` fuera de transacción;
- uso de `client` dentro de transacción;
- operaciones de actualización de stock;
- creación de cabeceras y detalles de venta.

**Cómo se prueba:** se simula `db.query` con `jest.fn()` y se inspeccionan
sus argumentos:

```javascript
expect(db.query).toHaveBeenCalledWith(expect.stringContaining('SELECT'), [
  valorEsperado,
]);
```

**Por qué se elaboró:** una consulta SQL puede ser sintácticamente válida y
seguir teniendo parámetros equivocados. Estas pruebas protegen el contrato
entre servicios y base de datos.

## 7.10 `config.db.test.js`

**Archivo de prueba:**

```text
tests/unit/config.db.test.js
```

**Archivo de origen:**

```text
src/config/db.js
```

**Qué se busca probar:**

- uso de `DATABASE_URL`;
- uso de variables individuales `DB_HOST`, `DB_PORT`, `DB_NAME`,
  `DB_USER` y `DB_PASSWORD`;
- configuración SSL;
- cantidad de conexiones del pool;
- delegación de `query`;
- cierre del pool;
- manejo de errores del pool;
- comportamiento diferente en entorno de prueba y producción.

**Técnica especial:** se usan mocks de `pg` y `jest.isolateModules()` para
cargar `db.js` varias veces con diferentes variables de entorno.

Esto permite verificar la configuración sin conectarse realmente a Supabase.

## 7.11 `config.supabase.test.js`

**Archivo de prueba:**

```text
tests/unit/config.supabase.test.js
```

**Archivo de origen:**

```text
src/config/supabase.js
```

**Qué se busca probar:**

- creación del cliente cuando existe URL y clave;
- uso de `SUPABASE_SECRET_KEY`;
- uso alternativo de `SUPABASE_KEY`;
- exportación de `null` si falta la clave;
- mensaje informativo fuera del entorno de pruebas.

**Seguridad:** las pruebas usan valores temporales simulados y no necesitan
guardar credenciales reales dentro del código.

## 7.12 `errorHandler.test.js`

**Archivo de prueba:**

```text
tests/unit/errorHandler.test.js
```

**Archivo de origen:**

```text
src/middlewares/errorHandler.js
```

**Unidad probada:** función `errorHandler(err, req, res, next)`.

**Qué se busca probar:**

- errores de validación con código 400;
- errores con `status` explícito;
- mensajes de inexistencia, duplicidad o stock insuficiente;
- errores inesperados con código 500;
- formato uniforme:

```json
{
  "exito": false,
  "error": "Mensaje del error"
}
```

El objetivo es que los controladores no tengan que repetir la conversión de
errores en cada ruta.

## 7.13 `defectos-conocidos.test.js`

**Archivo de prueba:**

```text
tests/unit/defectos-conocidos.test.js
```

**Archivos de origen:**

```text
src/utils/validadores.js
src/utils/calculos.js
src/services/productoService.js
src/services/clienteService.js
src/config/db.js
```

**Técnica utilizada:** `test.failing`.

Estos casos describen el comportamiento correcto esperado, pero se mantienen
marcados como fallos conocidos mientras el defecto siga presente. Se
documentan:

- conversión de cadenas vacías, `null` o booleanos en validadores numéricos;
- aceptación de `Infinity`;
- redondeo afectado por precisión de coma flotante;
- precio `null` en productos;
- teléfono numérico en clientes;
- existencia de una contraseña predeterminada en configuración.

Cuando se corrija un defecto, se debe eliminar `.failing` y dejar la prueba
como un caso normal de regresión.

## 7.14 `controllers.test.js`

**Archivo de prueba:**

```text
tests/unit/controllers.test.js
```

**Archivos de origen:**

```text
src/controllers/clienteController.js
src/controllers/productoController.js
src/controllers/ventaController.js
src/controllers/dashboardController.js
```

**Técnica utilizada:** pruebas unitarias con servicios y módulo de base de
datos simulados.

Se comprueban la transformación de filtros, el formato de las respuestas,
los códigos HTTP para altas y el reenvío de errores al middleware. El
controlador del dashboard verifica la combinación de las cuatro consultas
de métricas. Estas pruebas no levantan Express ni requieren una conexión real
a Supabase.

## 8. Diferencia entre pruebas unitarias, API e integración

### Pruebas unitarias

Están en:

```text
tests/unit/
```

Prueban funciones y módulos aislados. Usan mocks y no requieren levantar el
servidor ni conectarse a una base de datos real.

### Pruebas de API

Están en:

```text
tests/api/
```

Usan Supertest sobre la aplicación Express. Comprueban rutas, códigos HTTP,
middlewares y respuestas JSON.

### Pruebas de integración

Están en:

```text
tests/integration/
```

Comprueban la interacción con componentes externos o flujos más completos.
Por eso el script principal las excluye para mantener una ejecución rápida y
repetible.

## 9. Guion recomendado para la presentación

### Diapositiva 1: objetivo

“Las pruebas unitarias verifican las reglas de negocio de forma aislada y
evitan depender de PostgreSQL o Supabase.”

### Diapositiva 2: estructura

Mostrar:

```text
src/       código de producción
tests/unit pruebas unitarias
tests/api  pruebas HTTP
tests/mocks dependencias simuladas
```

### Diapositiva 3: funciones puras

Explicar `calcularSubtotal`, `calcularIVA`, `evaluarNivelStock` y
`validarCedula`. Son fáciles de probar porque reciben datos y devuelven un
resultado determinista.

### Diapositiva 4: servicios

Explicar que los servicios aplican reglas de negocio y usan repositorios
simulados. Presentar `ClienteService`, `ProductoService` y `VentaService`.

### Diapositiva 5: transacciones

Mostrar:

```text
BEGIN -> operaciones -> COMMIT
BEGIN -> error -> ROLLBACK
```

Explicar que esto protege la consistencia del inventario.

### Diapositiva 6: repositorios

Mostrar que se verifican SQL, parámetros, filtros y uso del cliente
transaccional sin abrir una conexión real.

### Diapositiva 7: técnicas

Mencionar partición de equivalencia, análisis de valores límite, pruebas de
excepciones, mocks y pruebas de regresión.

### Diapositiva 8: ejecución

Mostrar:

```powershell
npm run test:unit
npm run test:coverage
```

Explicar que `--runInBand` ejecuta las pruebas en serie.

### Diapositiva 9: resultados

Presentar el resumen que entregue Jest:

```text
Test Suites: ... passed
Tests:       ... passed
Coverage:    statements, branches, functions y lines
```

### Diapositiva 10: conclusión

“Las pruebas verifican cálculos, validaciones, inventario, transacciones,
persistencia y errores. Los mocks permiten repetirlas rápidamente y detectar
regresiones antes de desplegar.”

## 10. Mensaje final

La suite unitaria no busca probar todo el sistema como un usuario final. Su
responsabilidad es comprobar que cada unidad cumpla su contrato. Las pruebas
de API e integración complementan este trabajo en niveles superiores.

La combinación de ambos niveles permite localizar mejor los errores:

- si falla una función matemática, el problema está en `utils`;
- si falla una regla de negocio, el problema está en `services`;
- si falla el SQL o un parámetro, el problema está en `repositories`;
- si falla el formato HTTP, el problema está en `controllers`, `routes` o
  `middlewares`;
- si falla la conexión, el problema está en `config`.
