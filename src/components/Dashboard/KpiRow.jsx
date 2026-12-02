import { useEffect, useRef, useState } from 'react';
import {
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
  Copy,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Tooltip,
} from 'recharts';

function KpiRow({ data }) {
  const [openMenu, setOpenMenu] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!openMenu) return;

    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpenMenu(null);
        return;
      }

      const clickedInsideMenuOrTrigger =
        event.target.closest('[data-kpi-popover="true"]') ||
        event.target.closest('[data-kpi-trigger="true"]');

      if (!clickedInsideMenuOrTrigger) {
        setOpenMenu(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openMenu]);

  const totalRetrasoExacto = data.reduce(
    (acc, item) => acc + (Number(item.retrasoHoras) || 0),
    0
  );
  const totalToneladasExactas = data.reduce(
    (acc, item) => acc + (Number(item.toneladasProducidas) || 0),
    0
  );
  const totalMetaExacta = data.reduce(
    (acc, item) => acc + (Number(item.metaToneladas) || 0),
    0
  );
  const totalHectareasExactas = data.reduce(
    (acc, item) => acc + (Number(item.hectareasCosechadas) || 0),
    0
  );

  const promedioEficienciaExacto =
    data.length === 0
      ? 0
      : data.reduce(
          (acc, item) => acc + (Number(item.eficienciaDistribucionPct) || 0),
          0
        ) / data.length;

  const cumplimientoExacto =
    totalMetaExacta === 0 ? 0 : (totalToneladasExactas / totalMetaExacta) * 100;
  const cumplimientoPct = cumplimientoExacto.toFixed(1);
  const metaSuperada = cumplimientoExacto > 100;

  function toggleMenu(key) {
    setOpenMenu((prev) => (prev === key ? null : key));
  }

  async function handleCopy(key, textoACopiar) {
    try {
      await navigator.clipboard.writeText(String(textoACopiar));
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
        setOpenMenu((current) => (current === key ? null : current));
      }, 900);
    } catch {
      // Evita interrumpir la interfaz si el navegador restringe el portapapeles
    }
  }

  const monthlyMap = data.reduce((acc, item) => {
    if (!acc[item.fecha]) {
      acc[item.fecha] = {
        fecha: item.fecha,
        retraso: 0,
        toneladas: 0,
        hectareas: 0,
        eficienciaSum: 0,
        count: 0,
      };
    }
    acc[item.fecha].retraso += Number(item.retrasoHoras) || 0;
    acc[item.fecha].toneladas += Number(item.toneladasProducidas) || 0;
    acc[item.fecha].hectareas += Number(item.hectareasCosechadas) || 0;
    acc[item.fecha].eficienciaSum += Number(item.eficienciaDistribucionPct) || 0;
    acc[item.fecha].count += 1;
    return acc;
  }, {});

  const sparklineData = Object.values(monthlyMap)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((m) => ({
      fecha: m.fecha.slice(0, 7),
      retraso: Number(m.retraso.toFixed(2)),
      toneladas: m.toneladas,
      hectareas: m.hectareas,
      eficiencia: Number((m.eficienciaSum / m.count).toFixed(1)),
    }));

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
    >
      {/* Tarjeta 1: Retraso en Horas */}
      <div className="relative bg-white rounded-xl border border-slate-200 border-t-4 border-t-rose-700 p-5 text-slate-900 shadow-2xs flex flex-col justify-between min-h-44">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {totalRetrasoExacto.toFixed(2)} hrs
              </span>
              <span className="text-xs font-medium text-rose-700 inline-flex items-center">
                Logística <ArrowDownRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800 mt-0.5">
              Suma de Retraso en Ruta
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Horas acumuladas de demora en entregas.
            </p>
          </div>

          <button
            type="button"
            data-kpi-trigger="true"
            onClick={() => toggleMenu('retraso')}
            aria-label="Opciones de Suma de Retraso en Ruta"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer shrink-0"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {openMenu === 'retraso' && (
          <div
            data-kpi-popover="true"
            className="absolute right-4 top-12 z-20 w-60 rounded-xl border border-slate-200 bg-white p-3 text-slate-800 shadow-lg"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Detalle exacto
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-900">
              {totalRetrasoExacto} horas acumuladas
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              En {data.length} {data.length === 1 ? 'registro' : 'registros'}.
            </p>
            <button
              type="button"
              onClick={() => handleCopy('retraso', totalRetrasoExacto)}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 cursor-pointer"
            >
              {copiedKey === 'retraso' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar valor exacto</span>
                </>
              )}
            </button>
          </div>
        )}

        <div className="h-14 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <Tooltip
                formatter={(value) => [`${value} hrs`, 'Retraso']}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#fff',
                }}
                itemStyle={{ color: '#fff' }}
                labelStyle={{ color: '#cbd5e1', fontWeight: 600 }}
              />
              <Area
                type="monotone"
                dataKey="retraso"
                stroke="#be123c"
                strokeWidth={2}
                fill="rgba(190, 18, 60, 0.08)"
                dot={sparklineData.length === 1 ? { r: 3, fill: '#be123c' } : false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tarjeta 2: Toneladas Producidas */}
      <div className="relative bg-white rounded-xl border border-slate-200 border-t-4 border-t-emerald-700 p-5 text-slate-900 shadow-2xs flex flex-col justify-between min-h-44">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-2xl font-bold text-slate-900">
                {totalToneladasExactas.toLocaleString('es-HN')} t
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                {cumplimientoPct}% meta
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800 mt-0.5">
              Toneladas Producidas
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Volumen cosechado frente a la meta prevista.
            </p>
          </div>

          <button
            type="button"
            data-kpi-trigger="true"
            onClick={() => toggleMenu('toneladas')}
            aria-label="Opciones de Toneladas Producidas"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer shrink-0"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {openMenu === 'toneladas' && (
          <div
            data-kpi-popover="true"
            className="absolute right-4 top-12 z-20 w-64 rounded-xl border border-slate-200 bg-white p-3 text-slate-800 shadow-lg"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Detalle exacto
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-900">
              {totalToneladasExactas} t producidas / {totalMetaExacta} t meta
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Cumplimiento exacto: {cumplimientoExacto.toFixed(4)}%
              {metaSuperada ? ' (Meta superada)' : ''}
            </p>
            <button
              type="button"
              onClick={() => handleCopy('toneladas', totalToneladasExactas)}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 cursor-pointer"
            >
              {copiedKey === 'toneladas' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar toneladas exactas</span>
                </>
              )}
            </button>
          </div>
        )}

        <div className="h-14 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <Tooltip
                formatter={(value) => [
                  `${Number(value).toLocaleString('es-HN')} t`,
                  'Producción',
                ]}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#fff',
                }}
                itemStyle={{ color: '#fff' }}
                labelStyle={{ color: '#cbd5e1', fontWeight: 600 }}
              />
              <Area
                type="linear"
                dataKey="toneladas"
                stroke="#047857"
                strokeWidth={2}
                fill="rgba(4, 120, 87, 0.08)"
                dot={{ r: 2.5, fill: '#047857' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tarjeta 3: Hectáreas Cosechadas */}
      <div className="relative bg-white rounded-xl border border-slate-200 border-t-4 border-t-amber-600 p-5 text-slate-900 shadow-2xs flex flex-col justify-between min-h-44">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {totalHectareasExactas.toLocaleString('es-HN')} ha
              </span>
              <span className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                {data.length} {data.length === 1 ? 'lote' : 'lotes'}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800 mt-0.5">
              Hectáreas Cosechadas
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Superficie total cubierta en la selección.
            </p>
          </div>

          <button
            type="button"
            data-kpi-trigger="true"
            onClick={() => toggleMenu('hectareas')}
            aria-label="Opciones de Hectáreas Cosechadas"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer shrink-0"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {openMenu === 'hectareas' && (
          <div
            data-kpi-popover="true"
            className="absolute right-4 top-12 z-20 w-60 rounded-xl border border-slate-200 bg-white p-3 text-slate-800 shadow-lg"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Detalle exacto
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-900">
              {totalHectareasExactas} hectáreas exactas
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Distribuidas en {data.length}{' '}
              {data.length === 1 ? 'lote activo' : 'lotes activos'}.
            </p>
            <button
              type="button"
              onClick={() => handleCopy('hectareas', totalHectareasExactas)}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 cursor-pointer"
            >
              {copiedKey === 'hectareas' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar hectáreas exactas</span>
                </>
              )}
            </button>
          </div>
        )}

        <div className="h-14 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <Tooltip
                formatter={(value) => [
                  `${Number(value).toLocaleString('es-HN')} ha`,
                  'Hectáreas',
                ]}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#fff',
                }}
                itemStyle={{ color: '#fff' }}
                labelStyle={{ color: '#cbd5e1', fontWeight: 600 }}
              />
              <Area
                type="monotone"
                dataKey="hectareas"
                stroke="#d97706"
                strokeWidth={2}
                fill="rgba(217, 119, 6, 0.1)"
                dot={sparklineData.length === 1 ? { r: 3, fill: '#d97706' } : false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tarjeta 4: Eficiencia de Distribución */}
      <div className="relative bg-white rounded-xl border border-slate-200 border-t-4 border-t-slate-800 p-5 text-slate-900 shadow-2xs flex flex-col justify-between min-h-44">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {promedioEficienciaExacto.toFixed(2)}%
              </span>
              <span className="text-xs font-medium text-slate-600 inline-flex items-center">
                Promedio <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800 mt-0.5">
              Eficiencia de Distribución
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Porcentaje promedio de entregas efectivas.
            </p>
          </div>

          <button
            type="button"
            data-kpi-trigger="true"
            onClick={() => toggleMenu('eficiencia')}
            aria-label="Opciones de Eficiencia de Distribución"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer shrink-0"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {openMenu === 'eficiencia' && (
          <div
            data-kpi-popover="true"
            className="absolute right-4 top-12 z-20 w-60 rounded-xl border border-slate-200 bg-white p-3 text-slate-800 shadow-lg"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Detalle exacto
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-900">
              {promedioEficienciaExacto.toFixed(4)}% promedio
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Calculado sobre {data.length}{' '}
              {data.length === 1 ? 'registro' : 'registros'}.
            </p>
            <button
              type="button"
              onClick={() =>
                handleCopy('eficiencia', promedioEficienciaExacto.toFixed(4))
              }
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 cursor-pointer"
            >
              {copiedKey === 'eficiencia' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar valor exacto</span>
                </>
              )}
            </button>
          </div>
        )}

        <div className="h-14 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sparklineData}>
              <Tooltip
                formatter={(value) => [`${value}%`, 'Eficiencia']}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#fff',
                }}
                itemStyle={{ color: '#fff' }}
                labelStyle={{ color: '#cbd5e1', fontWeight: 600 }}
              />
              <Bar
                dataKey="eficiencia"
                fill="#334155"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default KpiRow;
