import { useState, useEffect } from 'react';
import { Plus, Users } from 'lucide-react';
import { DataTable } from './DataTable';
import { StatusBadge } from './StatusBadge';
import axios from 'axios';

export function PasajerosView() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    documento: '',
    telefono: '',
    email: '',
  });

  const [pasajerosDB, setPasajerosDB] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchPasajeros();
  }, []);

  const fetchPasajeros = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/pasajeros', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const formatted = res.data.map((p: any) => ({
        ...p,
        nombre: p.nombre_completo,
        documento: p.documento_identidad,
        viajeAsociado: '-', 
        embarcacion: '-',
        ruta: '-',
        estado: 'confirmado',
      }));
      setPasajerosDB(formatted);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditClick = (p: any) => {
    setFormData({
      nombreCompleto: p.nombre_completo,
      documento: p.documento_identidad,
      telefono: p.telefono || '',
      email: '',
    });
    setEditingId(p.id);
    setShowForm(true);
  };

  const estadoConfig = {
    confirmado: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Confirmado' },
    pendiente: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Pendiente' },
    embarcado: { bg: 'bg-green-100', text: 'text-green-700', label: 'Embarcado' },
  };

  const columns = [
    { key: 'nombre', label: 'Nombre Completo' },
    { key: 'documento', label: 'Documento' },
    { key: 'viajeAsociado', label: 'Viaje' },
    { key: 'embarcacion', label: 'Embarcación' },
    { key: 'ruta', label: 'Ruta' },
    {
      key: 'estado',
      label: 'Estado',
      render: (value: 'confirmado' | 'pendiente' | 'embarcado') => {
        const config = estadoConfig[value];
        return (
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
            {config.label}
          </span>
        );
      },
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const payload = {
        nombre_completo: formData.nombreCompleto,
        documento_identidad: formData.documento,
        telefono: formData.telefono,
      };

      if (editingId) {
        await axios.put(`http://localhost:5000/api/pasajeros/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('http://localhost:5000/api/pasajeros', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({ nombreCompleto: '', documento: '', telefono: '', email: '' });
      fetchPasajeros();
    } catch (error) {
      console.error('Error guardando pasajero:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Seguro que deseas eliminar a este pasajero?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/pasajeros/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchPasajeros();
      } catch (error) {
        console.error('Error eliminando:', error);
        alert('No se pudo eliminar. Es posible que esté asignado a un viaje.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Gestión de Pasajeros</h2>
          <p className="text-muted-foreground">Administra el registro de pasajeros del transporte fluvial</p>
        </div>
        <button
          onClick={() => {
            setFormData({ nombreCompleto: '', documento: '', telefono: '', email: '' });
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Nuevo Pasajero
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <h3 className="font-semibold mb-4">{editingId ? 'Editar Pasajero' : 'Registrar Nuevo Pasajero'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre Completo</label>
              <input
                type="text"
                value={formData.nombreCompleto}
                onChange={(e) => setFormData({ ...formData, nombreCompleto: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                placeholder="Roberto Sánchez"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Documento</label>
              <input
                type="text"
                value={formData.documento}
                onChange={(e) => setFormData({ ...formData, documento: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                placeholder="1122334455"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Teléfono</label>
              <input
                type="tel"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                placeholder="+57 310 1122334"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email (Opcional)</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                placeholder="correo@ejemplo.com"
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
                Guardar Pasajero
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Pasajeros</p>
          <p className="text-2xl font-bold text-foreground">{pasajerosDB.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Embarcados</p>
          <p className="text-2xl font-bold text-green-600">
            {pasajerosDB.filter((p) => p.estado === 'embarcado').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Confirmados</p>
          <p className="text-2xl font-bold text-blue-600">
            {pasajerosDB.filter((p) => p.estado === 'confirmado').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Pendientes</p>
          <p className="text-2xl font-bold text-yellow-600">
            {pasajerosDB.filter((p) => p.estado === 'pendiente').length}
          </p>
        </div>
      </div>

      {/* Info Alert */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
        <Users className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-primary">Estados de Pasajeros</p>
          <ul className="text-sm text-muted-foreground mt-1 space-y-0.5">
            <li>• <strong>Pendiente:</strong> Reserva registrada, pendiente de confirmación</li>
            <li>• <strong>Confirmado:</strong> Pasajero confirmado para el viaje</li>
            <li>• <strong>Embarcado:</strong> Pasajero ha abordado la embarcación</li>
          </ul>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={pasajerosDB}
        onView={(row) => console.log('Ver', row)}
        onEdit={handleEditClick}
        onDelete={(row) => handleDelete(row.id)}
      />
    </div>
  );
}
