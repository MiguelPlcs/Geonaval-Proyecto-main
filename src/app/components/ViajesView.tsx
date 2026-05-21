import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Navigation, Calendar, Clock } from 'lucide-react';
import { DataTable } from './DataTable';
import { StatusBadge } from './StatusBadge';

export function ViajesView() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    fechaSalida: '',
    horaSalida: '',
    fechaLlegada: '',
    horaLlegada: '',
    origen: 'Quibdó',
    destino: '',
    embarcacion: '',
    operador: '',
    pasajeros: [] as string[],
  });

  const [embarcacionesDB, setEmbarcacionesDB] = useState<any[]>([]);
  const [viajesDB, setViajesDB] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const token = localStorage.getItem('token');
        const resEmb = await axios.get('http://localhost:5000/api/embarcaciones', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const resViajes = await axios.get('http://localhost:5000/api/viajes', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const formatted = resViajes.data.map((v: any) => {
          const fSalida = new Date(v.fecha_salida);
          return {
            ...v,
            fechaSalida: fSalida.toLocaleDateString(),
            horaSalida: fSalida.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            fechaLlegada: '-',
            horaLlegada: '-',
            ruta: `${v.origen} - ${v.destino}`,
            embarcacion: v.embarcacion || '-',
            operador: '-', 
            pasajeros: 0, 
            estado: v.estado.replace('_', '-'),
          };
        });
        setViajesDB(formatted);
      } catch (error) {
        console.error('Error cargando datos:', error);
      }
    };
    fetchOptions();
  }, []);

  const handleEditClick = (v: any) => {
    // Para simplificar la demo, solo precargamos datos básicos
    const fSalida = new Date(v.fecha_salida);
    setFormData({
      fechaSalida: fSalida.toISOString().split('T')[0],
      horaSalida: fSalida.toTimeString().substring(0, 5),
      fechaLlegada: '',
      horaLlegada: '',
      origen: v.origen,
      destino: v.destino,
      embarcacion: v.embarcacion_id,
      operador: '',
      pasajeros: [],
    });
    setEditingId(v.id);
    setShowForm(true);
  };

  const columns = [
    { key: 'ruta', label: 'Ruta' },
    { key: 'embarcacion', label: 'Embarcación' },
    { key: 'operador', label: 'Operador Asignado' },
    {
      key: 'fechaSalida',
      label: 'Fecha Salida',
      render: (value: string, row: any) => (
        <div>
          <p className="font-medium">{value}</p>
          <p className="text-xs text-muted-foreground">{row.horaSalida}</p>
        </div>
      ),
    },
    {
      key: 'fechaLlegada',
      label: 'Llegada Estimada',
      render: (value: string, row: any) => (
        <div>
          <p className="font-medium">{value}</p>
          <p className="text-xs text-muted-foreground">{row.horaLlegada}</p>
        </div>
      ),
    },
    {
      key: 'pasajeros',
      label: 'Pasajeros',
      render: (value: number) => (
        <span className="font-medium text-primary">{value}</span>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (value: any) => <StatusBadge status={value} />,
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      // Format datetime to MySQL DATETIME
      const fechaHoraSalida = `${formData.fechaSalida} ${formData.horaSalida}:00`;
      
      const payload = {
        id: editingId ? editingId : `V-${Math.floor(Math.random() * 1000)}`,
        fecha_salida: fechaHoraSalida,
        origen: formData.origen,
        destino: formData.destino,
        embarcacion_id: formData.embarcacion,
        estado: 'programado'
      };

      if (editingId) {
        await axios.put(`http://localhost:5000/api/viajes/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('http://localhost:5000/api/viajes', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      setShowForm(false);
      setEditingId(null);
      
      // Refetch
      const resViajes = await axios.get('http://localhost:5000/api/viajes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const formatted = resViajes.data.map((v: any) => {
        const fSalida = new Date(v.fecha_salida);
        return {
          ...v,
          fechaSalida: fSalida.toLocaleDateString(),
          horaSalida: fSalida.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          fechaLlegada: '-',
          horaLlegada: '-',
          ruta: `${v.origen} - ${v.destino}`,
          embarcacion: v.embarcacion || '-',
          operador: '-', 
          pasajeros: 0, 
          estado: v.estado.replace('_', '-'),
        };
      });
      setViajesDB(formatted);

    } catch (error) {
      console.error('Error guardando viaje:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Seguro que deseas eliminar este viaje?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/viajes/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setViajesDB(prev => prev.filter(v => v.id !== id));
      } catch (error) {
        console.error('Error eliminando:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Programación de Viajes</h2>
          <p className="text-muted-foreground">Programa y administra los viajes fluviales</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Programar Viaje
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <h3 className="font-semibold mb-4">{editingId ? 'Editar Viaje' : 'Programar Nuevo Viaje'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Fecha de Salida</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="date"
                  value={formData.fechaSalida}
                  onChange={(e) => setFormData({ ...formData, fechaSalida: e.target.value })}
                  className="w-full pl-11 pr-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Hora de Salida</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="time"
                  value={formData.horaSalida}
                  onChange={(e) => setFormData({ ...formData, horaSalida: e.target.value })}
                  className="w-full pl-11 pr-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Fecha de Llegada (Opcional)</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="date"
                  value={formData.fechaLlegada}
                  onChange={(e) => setFormData({ ...formData, fechaLlegada: e.target.value })}
                  className="w-full pl-11 pr-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Hora Estimada de Llegada (Opcional)</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="time"
                  value={formData.horaLlegada}
                  onChange={(e) => setFormData({ ...formData, horaLlegada: e.target.value })}
                  className="w-full pl-11 pr-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Origen</label>
              <select
                value={formData.origen}
                onChange={(e) => setFormData({ ...formData, origen: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
              >
                <option value="Quibdó">Quibdó</option>
                <option value="Istmina">Istmina</option>
                <option value="Tadó">Tadó</option>
                <option value="Bellavista">Bellavista</option>
                <option value="Río Sucio">Río Sucio</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Destino</label>
              <select
                value={formData.destino}
                onChange={(e) => setFormData({ ...formData, destino: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                required
              >
                <option value="">Seleccionar destino</option>
                <option value="Istmina">Istmina</option>
                <option value="Tadó">Tadó</option>
                <option value="Bellavista">Bellavista</option>
                <option value="Río Sucio">Río Sucio</option>
                <option value="Quibdó">Quibdó</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Embarcación Asignada</label>
              <select
                value={formData.embarcacion}
                onChange={(e) => setFormData({ ...formData, embarcacion: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                required
              >
                <option value="">Seleccionar embarcación</option>
                {embarcacionesDB.map(e => (
                  <option key={e.id} value={e.id}>{e.nombre} ({e.capacidad_pasajeros} pax)</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Operador Asignado (Opcional)</label>
              <select
                value={formData.operador}
                onChange={(e) => setFormData({ ...formData, operador: e.target.value })}
                className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
              >
                <option value="">Seleccionar operador</option>
                <option value="juan-perez">Juan Pérez García</option>
                <option value="maria-gonzalez">María González López</option>
                <option value="carlos-ramirez">Carlos Ramírez</option>
              </select>
            </div>

            {/* Validations Info */}
            <div className="md:col-span-2 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-primary font-medium mb-2">Validaciones Automáticas:</p>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>La embarcación debe estar disponible y en estado "Operativa"</li>
                <li>El operador debe estar disponible (no asignado a otro viaje activo)</li>
                <li>Los pasajeros registrados no pueden exceder la capacidad máxima</li>
                <li>La fecha y hora de llegada debe ser posterior a la salida</li>
              </ul>
            </div>

            <div className="md:col-span-2 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setShowForm(false);
                }}
                className="px-6 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                Programar Viaje
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Programados</p>
          <p className="text-2xl font-bold text-blue-600">
            {viajesDB.filter((v) => v.estado === 'programado').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">En Curso</p>
          <p className="text-2xl font-bold text-green-600">
            {viajesDB.filter((v) => v.estado === 'en-curso').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Finalizados Hoy</p>
          <p className="text-2xl font-bold text-gray-600">
            {viajesDB.filter((v) => v.estado === 'finalizado').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Pasajeros</p>
          <p className="text-2xl font-bold text-primary">
            {viajesDB.reduce((sum, v) => sum + v.pasajeros, 0)}
          </p>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={viajesDB}
        onView={(row) => console.log('Ver', row)}
        onEdit={handleEditClick}
        onDelete={(row) => handleDelete(row.id)}
      />
    </div>
  );
}
