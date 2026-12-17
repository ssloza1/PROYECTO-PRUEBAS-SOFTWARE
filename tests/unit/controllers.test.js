jest.mock('../../src/services/clienteService', () => ({
  listarClientes: jest.fn(),
  obtenerPorId: jest.fn(),
  registrarCliente: jest.fn(),
  actualizarCliente: jest.fn(),
  desactivarCliente: jest.fn(),
}));

jest.mock('../../src/services/productoService', () => ({
  listarProductos: jest.fn(),
  obtenerPorId: jest.fn(),
  registrarProducto: jest.fn(),
  actualizarProducto: jest.fn(),
  desactivarProducto: jest.fn(),
}));

jest.mock('../../src/services/ventaService', () => ({
  listarVentas: jest.fn(),
  obtenerPorId: jest.fn(),
  registrarVenta: jest.fn(),
  anularVenta: jest.fn(),
}));

jest.mock('../../src/config/db', () => ({
  query: jest.fn(),
}));

const clienteController = require('../../src/controllers/clienteController');
const dashboardController = require('../../src/controllers/dashboardController');
const productoController = require('../../src/controllers/productoController');
const ventaController = require('../../src/controllers/ventaController');
const clienteService = require('../../src/services/clienteService');
const productoService = require('../../src/services/productoService');
const ventaService = require('../../src/services/ventaService');
const db = require('../../src/config/db');

function crearResponse() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('Controladores HTTP', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('ClienteController', () => {
    test('lista clientes y transforma los filtros de consulta', async () => {
      const clientes = [{ id_cliente: 1, nombre: 'Ana' }];
      clienteService.listarClientes.mockResolvedValue(clientes);
      const req = { query: { activo: 'true', q: 'Ana' } };
      const res = crearResponse();

      await clienteController.listar(req, res, jest.fn());

      expect(clienteService.listarClientes).toHaveBeenCalledWith({
        activo: true,
        busqueda: 'Ana',
      });
      expect(res.json).toHaveBeenCalledWith({
        exito: true,
        total: 1,
        datos: clientes,
      });
    });

    test('devuelve un cliente por ID', async () => {
      const cliente = { id_cliente: 4, nombre: 'Luis' };
      clienteService.obtenerPorId.mockResolvedValue(cliente);
      const res = crearResponse();

      await clienteController.obtenerPorId({ params: { id: '4' } }, res, jest.fn());

      expect(clienteService.obtenerPorId).toHaveBeenCalledWith('4');
      expect(res.json).toHaveBeenCalledWith({ exito: true, datos: cliente });
    });

    test('crea clientes con estado 201', async () => {
      const body = { nombre: 'Eva' };
      const cliente = { id_cliente: 5, ...body };
      clienteService.registrarCliente.mockResolvedValue(cliente);
      const res = crearResponse();

      await clienteController.crear({ body }, res, jest.fn());

      expect(clienteService.registrarCliente).toHaveBeenCalledWith(body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        exito: true,
        mensaje: 'Cliente registrado exitosamente',
        datos: cliente,
      });
    });

    test('actualiza y desactiva clientes', async () => {
      const actualizado = { id_cliente: 2, nombre: 'Luis' };
      const desactivado = { id_cliente: 2, activo: false };
      clienteService.actualizarCliente.mockResolvedValue(actualizado);
      clienteService.desactivarCliente.mockResolvedValue(desactivado);
      const req = { params: { id: '2' }, body: { nombre: 'Luis' } };
      const res = crearResponse();

      await clienteController.actualizar(req, res, jest.fn());
      await clienteController.eliminar(req, res, jest.fn());

      expect(clienteService.actualizarCliente).toHaveBeenCalledWith('2', req.body);
      expect(clienteService.desactivarCliente).toHaveBeenCalledWith('2');
      expect(res.json).toHaveBeenNthCalledWith(1, {
        exito: true,
        mensaje: 'Cliente actualizado exitosamente',
        datos: actualizado,
      });
      expect(res.json).toHaveBeenNthCalledWith(2, {
        exito: true,
        mensaje: 'Cliente desactivado exitosamente',
        datos: desactivado,
      });
    });

    test('reenvía errores del servicio al middleware', async () => {
      const error = new Error('Error al registrar cliente');
      clienteService.registrarCliente.mockRejectedValue(error);
      const next = jest.fn();

      await clienteController.crear({ body: {} }, crearResponse(), next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('ProductoController', () => {
    test('lista productos y normaliza los filtros', async () => {
      const productos = [{ id_producto: 3, nombre: 'Teclado' }];
      productoService.listarProductos.mockResolvedValue(productos);
      const req = {
        query: {
          activo: 'false',
          id_categoria: '2',
          stock_bajo: 'true',
          q: 'teclado',
        },
      };
      const res = crearResponse();

      await productoController.listar(req, res, jest.fn());

      expect(productoService.listarProductos).toHaveBeenCalledWith({
        activo: false,
        id_categoria: 2,
        stock_bajo: true,
        busqueda: 'teclado',
      });
      expect(res.json).toHaveBeenCalledWith({
        exito: true,
        total: 1,
        datos: productos,
      });
    });

    test('obtiene un producto por ID', async () => {
      const producto = { id_producto: 3, nombre: 'Teclado' };
      productoService.obtenerPorId.mockResolvedValue(producto);
      const res = crearResponse();

      await productoController.obtenerPorId({ params: { id: '3' } }, res, jest.fn());

      expect(productoService.obtenerPorId).toHaveBeenCalledWith('3');
      expect(res.json).toHaveBeenCalledWith({ exito: true, datos: producto });
    });

    test('crea productos con estado 201', async () => {
      const body = { nombre: 'Mouse' };
      const producto = { id_producto: 4, ...body };
      productoService.registrarProducto.mockResolvedValue(producto);
      const res = crearResponse();

      await productoController.crear({ body }, res, jest.fn());

      expect(productoService.registrarProducto).toHaveBeenCalledWith(body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        exito: true,
        mensaje: 'Producto creado exitosamente',
        datos: producto,
      });
    });

    test('actualiza y desactiva productos', async () => {
      const actualizado = { id_producto: 3, nombre: 'Teclado nuevo' };
      const desactivado = { id_producto: 3, activo: false };
      productoService.actualizarProducto.mockResolvedValue(actualizado);
      productoService.desactivarProducto.mockResolvedValue(desactivado);
      const req = { params: { id: '3' }, body: { nombre: 'Teclado nuevo' } };
      const res = crearResponse();

      await productoController.actualizar(req, res, jest.fn());
      await productoController.eliminar(req, res, jest.fn());

      expect(productoService.actualizarProducto).toHaveBeenCalledWith('3', req.body);
      expect(productoService.desactivarProducto).toHaveBeenCalledWith('3');
      expect(res.json).toHaveBeenNthCalledWith(1, {
        exito: true,
        mensaje: 'Producto actualizado exitosamente',
        datos: actualizado,
      });
      expect(res.json).toHaveBeenNthCalledWith(2, {
        exito: true,
        mensaje: 'Producto desactivado exitosamente',
        datos: desactivado,
      });
    });

    test('reenvía errores del servicio al middleware', async () => {
      const error = new Error('Error al registrar producto');
      productoService.registrarProducto.mockRejectedValue(error);
      const next = jest.fn();

      await productoController.crear({ body: {} }, crearResponse(), next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('VentaController', () => {
    test('lista ventas con ID de cliente y estado normalizados', async () => {
      const ventas = [{ id_venta: 1, estado: 'COMPLETADA' }];
      ventaService.listarVentas.mockResolvedValue(ventas);
      const req = { query: { id_cliente: '7', estado: 'completada' } };
      const res = crearResponse();

      await ventaController.listar(req, res, jest.fn());

      expect(ventaService.listarVentas).toHaveBeenCalledWith({
        id_cliente: 7,
        estado: 'COMPLETADA',
      });
      expect(res.json).toHaveBeenCalledWith({
        exito: true,
        total: 1,
        datos: ventas,
      });
    });

    test('obtiene una venta por ID', async () => {
      const venta = { id_venta: 8, total: 12.5 };
      ventaService.obtenerPorId.mockResolvedValue(venta);
      const res = crearResponse();

      await ventaController.obtenerPorId({ params: { id: '8' } }, res, jest.fn());

      expect(ventaService.obtenerPorId).toHaveBeenCalledWith('8');
      expect(res.json).toHaveBeenCalledWith({ exito: true, datos: venta });
    });

    test('crea una venta con estado 201', async () => {
      const body = { id_cliente: 1, detalles: [] };
      const venta = { id_venta: 9, total: 0 };
      ventaService.registrarVenta.mockResolvedValue(venta);
      const res = crearResponse();

      await ventaController.crear({ body }, res, jest.fn());

      expect(ventaService.registrarVenta).toHaveBeenCalledWith(body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        exito: true,
        mensaje: 'Venta registrada exitosamente',
        datos: venta,
      });
    });

    test('anula una venta y reenvía errores al middleware', async () => {
      const resultado = { mensaje: 'Venta anulada', venta: { id_venta: 9 } };
      ventaService.anularVenta.mockResolvedValue(resultado);
      const req = { params: { id: '9' } };
      const res = crearResponse();

      await ventaController.anular(req, res, jest.fn());

      expect(ventaService.anularVenta).toHaveBeenCalledWith('9');
      expect(res.json).toHaveBeenCalledWith({
        exito: true,
        mensaje: resultado.mensaje,
        datos: resultado.venta,
      });

      const error = new Error('Error al anular venta');
      ventaService.anularVenta.mockRejectedValueOnce(error);
      const next = jest.fn();

      await ventaController.anular(req, crearResponse(), next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('DashboardController', () => {
    test('combina las cuatro consultas en la respuesta de métricas', async () => {
      const rows = [
        { total_ventas: 2 },
        { total_productos: 4 },
        { total_clientes: 3 },
        [{ id_venta: 1 }],
      ];
      rows.forEach((result) => db.query.mockResolvedValueOnce({ rows: Array.isArray(result) ? result : [result] }));
      const res = crearResponse();

      await dashboardController.obtenerMetricas({}, res, jest.fn());

      expect(db.query).toHaveBeenCalledTimes(4);
      expect(res.json).toHaveBeenCalledWith({
        exito: true,
        datos: {
          ventas: rows[0],
          inventario: rows[1],
          clientes: rows[2],
          ultimas_ventas: rows[3],
        },
      });
    });

    test('reenvía errores de base de datos al middleware', async () => {
      const error = new Error('Conexión rechazada');
      db.query.mockRejectedValueOnce(error);
      const next = jest.fn();

      await dashboardController.obtenerMetricas({}, crearResponse(), next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
