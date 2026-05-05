import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabase';
import { ShieldAlert, Trash2, ArrowLeft, Download } from 'lucide-react';

export default function Admin() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'NHaus2026') {
      setIsAuthenticated(true);
    } else {
      alert('Contraseña incorrecta');
    }
  };

  const handleReset = async () => {
    const confirmReset = window.confirm('¿ESTÁS SEGURO? Esto borrará TODO el ranking de forma irreversible.');
    if (!confirmReset) return;

    setIsDeleting(true);
    try {
      // Usar match para borrar todos los registros (si no hay RLS que lo impida, o si la política lo permite)
      // Supabase requiere un filtro para delete() en el cliente.
      // Usamos .neq('score', -1) porque sabemos con certeza que la columna 'score' existe y nunca será -1.
      const { error } = await supabase
        .from('leaderboard')
        .delete()
        .neq('score', -1);

      if (error) throw error;
      alert('Ranking reseteado exitosamente.');
    } catch (err) {
      console.error(err);
      alert('Error al borrar la base de datos. Verifica los permisos de Supabase.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadCSV = async () => {
    setIsDownloading(true);
    try {
      const { data, error } = await supabase
        .from('leaderboard')
        .select('player_name, score, category_played, created_at')
        .order('score', { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) {
        alert('No hay datos para descargar.');
        return;
      }

      const headers = ['Posición', 'Jugador', 'Puntaje', 'Empresa', 'Fecha'];
      const csvRows = [headers.join(',')];
      
      data.forEach((row, index) => {
        const date = new Date(row.created_at).toLocaleString();
        csvRows.push(`${index + 1},"${row.player_name}",${row.score},"${row.category_played}","${date}"`);
      });

      const csvString = csvRows.join('\n');
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Ranking_NHaus_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('Error descargando el archivo CSV.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <form onSubmit={handleLogin} className="glass-card p-8 rounded-2xl w-full max-w-sm space-y-6 text-center">
          <ShieldAlert size={48} className="mx-auto text-emerald-400" />
          <h2 className="text-2xl font-black text-white">Panel de Control</h2>
          <input 
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Clave de acceso"
            className="input-premium w-full text-center"
          />
          <button type="submit" className="btn-premium w-full">Ingresar</button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-xl">
      <div className="glass-card p-8 rounded-2xl w-full space-y-8 text-center border-rose-500/30">
        <div className="space-y-2">
          <ShieldAlert size={48} className="mx-auto text-emerald-500" />
          <h2 className="text-3xl font-black text-white">PANEL DE EVENTO</h2>
          <p className="text-slate-400">Desde aquí puedes gestionar los datos del torneo.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 bg-emerald-500/10 rounded-xl border border-emerald-500/20 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white mb-2">Exportar Datos</h3>
              <p className="text-xs text-slate-400 mb-6">Descarga el ranking completo en Excel (CSV) para premiar a los ganadores.</p>
            </div>
            <button 
              onClick={handleDownloadCSV}
              disabled={isDownloading}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              <Download size={18} />
              {isDownloading ? 'Descargando...' : 'Descargar CSV'}
            </button>
          </div>

          <div className="p-6 bg-rose-500/10 rounded-xl border border-rose-500/20 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white mb-2">Resetear Ranking</h3>
              <p className="text-xs text-slate-400 mb-6">Borra todos los puntajes. Úsalo solo antes de iniciar el evento.</p>
            </div>
            <button 
              onClick={handleReset}
              disabled={isDeleting}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              <Trash2 size={18} />
              {isDeleting ? 'Borrando...' : 'Borrar Datos'}
            </button>
          </div>
        </div>

        <button 
          onClick={() => navigate('/')}
          className="flex items-center justify-center gap-2 text-slate-400 hover:text-white mx-auto font-bold mt-8"
        >
          <ArrowLeft size={16} /> Volver al Inicio
        </button>
      </div>
    </div>
  );
}
