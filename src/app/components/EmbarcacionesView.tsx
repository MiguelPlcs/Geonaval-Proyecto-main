import { useState, useEffect } from 'react';
import { Plus, Ship, ChevronDown, ChevronUp } from 'lucide-react';
import { DataTable } from './DataTable';
import { StatusBadge } from './StatusBadge';
import axios from 'axios';

export function EmbarcacionesView() {
  const [showForm, setShowForm] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    tipo: 'lancha',
    capacidad: '',
    estado: 'operativa',
    propietario: '',
    caracteristicas: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleEditClick = (emb: any) => {
    setFormData({
      nombre: emb.nombre,
      tipo: emb.tipo,
      capacidad: emb.capacidad_pasajeros,
      estado: emb.estado,
      propietario: emb.propietario_id || '',
      caracteristicas: emb.caracteristicas || '',
    });
    setEditingId(emb.id);
    setShowForm(true);
  };

  const [embarcaciones, setEmbarcaciones] = useState<any[]>([]);
  const [propietarios, setPropietarios] = useState<any[]>([]);

  useEffect(() => {
    fetchEmbarcaciones();
    fetchPropietarios();
  }, []);

  const fetchPropietarios = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/propietarios', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPropietarios(res.data);
    } catch (error) {
      console.error('Error cargando propietarios:', error);
    }
  };

  const fetchEmbarcaciones = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/embarcaciones', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Aseguramos de darle un formato compatible al componente
      const formattedData = res.data.map((e: any) => ({
        ...e,
        viajesAsignados: 0,
        tripulacion: [],
        viajes: []
      }));
      setEmbarcaciones(formattedData);
    } catch (error) {
      console.error('Error cargando embarcaciones:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const payload: any = {
        ...formData,
        capacidad_pasajeros: formData.capacidad,
        propietario_id: formData.propietario || null
      };

      if (editingId) {
        await axios.put(`http://localhost:5000/api/embarcaciones/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        payload.id = `E-${Math.floor(Math.random() * 1000)}`;
        await axios.post('http://localhost:5000/api/embarcaciones', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({ nombre: '', tipo: 'lancha', capacidad: '', estado: 'operativa', propietario: '', caracteristicas: '' });
      fetchEmbarcaciones(); // Recargar la lista
    } catch (error) {
      console.error('Error guardando embarcación:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta embarcación?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/embarcaciones/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchEmbarcaciones();
      } catch (error) {
        console.error('Error eliminando embarcación:', error);
        alert('No se pudo eliminar. Es posible que tenga viajes asignados.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Gestión de Embarcaciones</h2>
          <p className="text-muted-foreground">Administra el registro de embarcaciones fluviales</p>
        </div>
        <button
          onClick={() => {
            setFormData({ nombre: '', tipo: 'lancha', capacidad: '', estado: 'operativa', propietario: '', caracteristicas: '' });
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Nueva Embarcación
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <h3 className="font-semibold mb-4">{editingId ? 'Editar Embarcación' : 'Registrar Nueva Embarcación'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre de Embarcación</label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                placeholder="Ferry San José"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tipo</label>
              <select
                value={formData.tipo}
                onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
              >
                <option value="lancha">Lancha</option>
                <option value="ferry">Ferry</option>
                <option value="bote">Bote</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Capacidad de Pasajeros</label>
              <input
                type="number"
                value={formData.capacidad}
                onChange={(e) => setFormData({ ...formData, capacidad: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                placeholder="50"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Estado</label>
              <select
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
              >
                <option value="operativa">Operativa</option>
                <option value="mantenimiento">En Mantenimiento</option>
                <option value="fuera-servicio">Fuera de Servicio</option>
                <option value="inspeccion">En Inspección</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Propietario Asignado</label>
              <select
                value={formData.propietario}
                onChange={(e) => setFormData({ ...formData, propietario: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
              >
                <option value="">Ninguno / Sin asignar</option>
                {propietarios.map(p => (
                  <option key={p.id} value={p.id}>{p.nombre_completo || p.razon_social}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Características Técnicas</label>
              <textarea
                value={formData.caracteristicas}
                onChange={(e) => setFormData({ ...formData, caracteristicas: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                rows={3}
                placeholder="Descripción de características técnicas..."
              />
            </div>

            <div className="md:col-span-2 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="px-6 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                Guardar Embarcación
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Embarcaciones</p>
          <p className="text-2xl font-bold text-foreground">{embarcaciones.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Operativas</p>
          <p className="text-2xl font-bold text-green-600">
            {embarcaciones.filter((e) => e.estado === 'operativa').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">En Mantenimiento</p>
          <p className="text-2xl font-bold text-orange-600">
            {embarcaciones.filter((e) => e.estado === 'mantenimiento').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Viajes Totales</p>
          <p className="text-2xl font-bold text-primary">
            {embarcaciones.reduce((sum, e) => sum + e.viajesAsignados, 0)}
          </p>
        </div>
      </div>

      {/* Enhanced Table with Expandable Rows */}
      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Embarcación
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Propietario
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Viajes Asignados
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {embarcaciones.map((emb) => (
                <>
                  <tr key={emb.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{emb.nombre}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{emb.tipo}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{emb.propietario}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <StatusBadge status={emb.estado} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className="font-medium text-primary">{emb.viajesAsignados}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => handleEditClick(emb)}
                          className="text-blue-600 hover:text-blue-800 transition-colors font-medium"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(emb.id)}
                          className="text-red-600 hover:text-red-800 transition-colors font-medium"
                        >
                          Eliminar
                        </button>
                        <button
                          onClick={() => setExpandedRow(expandedRow === emb.id ? null : emb.id)}
                          className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors font-medium"
                        >
                          {expandedRow === emb.id ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              Ocultar
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              Detalles
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedRow === emb.id && (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 bg-blue-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-semibold text-sm mb-2">Tripulación Asignada:</h4>
                            <ul className="text-sm space-y-1">
                              {emb.tripulacion.map((t, i) => (
                                <li key={i} className="text-muted-foreground">• {t}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm mb-2">Viajes:</h4>
                            {emb.viajes.length > 0 ? (
                              <ul className="text-sm space-y-1">
                                {emb.viajes.map((v, i) => (
                                  <li key={i} className="text-muted-foreground">• {v}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-sm text-muted-foreground italic">Sin viajes asignados</p>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
