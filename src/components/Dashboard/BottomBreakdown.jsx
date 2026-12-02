import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  Cell,
} from 'recharts';

const CULTIVO_COLORS = ['#047857', '#1d4ed8', '#b45309', '#475569'];

const DEPTO_COLORS = {
  'El Paraíso': '#0f766e',
  'Copán': '#1d4ed8',
  'Intibucá': '#b45309',
  'Ocotepeque': '#4338ca',
  'Lempira': '#be123c',
  'Yoro': '#3f6212',
  'Francisco Morazán': '#334155',
  'Cortés': '#0369a1',
  'Olancho': '#92400e',
  'Comayagua': '#5b21b6',
};

const FALLBACK_DEPTO_COLORS = [
  '#0f766e',
  '#1d4ed8',
  '#b45309',
  '#4338ca',
  '#be123c',
  '#3f6212',
  '#334155',
];

function getDeptoColor(departamento, index) {
  return (
    DEPTO_COLORS[departamento] ||
    FALLBACK_DEPTO_COLORS[index % FALLBACK_DEPTO_COLORS.length]
  );
}

function BottomBreakdown({ data, filters = {}, onToggleFilter }) {
  const selectedCultivos = filters.cultivos || [];
  const selectedDeptos = filters.departamentos || [];

  const cultivoMap = data.reduce((acc, item) => {
    const cultivo = (item.cultivo || 'Sin cultivo').trim();
    if (!acc[cultivo]) {
      acc[cultivo] = { cultivo, toneladas: 0 };
    }
    acc[cultivo].toneladas += Number(item.toneladasProducidas) || 0;
    return acc;
  }, {});

  const cultivoData = Object.values(cultivoMap)
    .map((c) => ({
      cultivo: c.cultivo,
      toneladas: Number(c.toneladas.toFixed(0)),
    }))
    .sort((a, b) => b.toneladas - a.toneladas);

  const deptoMap = data.reduce((acc, item) => {
    const depto = (item.departamento || 'Sin departamento').trim();
    if (!acc[depto]) {
      acc[depto] = { departamento: depto, retraso: 0 };
    }
    acc[depto].retraso += Number(item.retrasoHoras) || 0;
    return acc;
  }, {});

  const deptoData = Object.values(deptoMap)
    .map((d) => ({
      departamento: d.departamento,
      retraso: Number(d.retraso.toFixed(2)),
    }))
    .sort((a, b) => b.retraso - a.retraso);

  const chartHeightDeptos = Math.max(256, deptoData.length * 36);

  function handleCultivoClick(entry) {
    const nombre =
      entry?.cultivo || entry?.activePayload?.[0]?.payload?.cultivo;
    if (onToggleFilter && nombre) {
      onToggleFilter('cultivos', nombre);
    }
  }

  function handleDeptoClick(entry) {
    const nombre =
      entry?.departamento || entry?.activePayload?.[0]?.payload?.departamento;
    if (onToggleFilter && nombre) {
      onToggleFilter('departamentos', nombre);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Toneladas Producidas por Cultivo */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 md:p-6 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Toneladas Producidas por Cultivo
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Volumen acumulado por cultivo según los filtros seleccionados
            </p>
          </div>
          {onToggleFilter && (
            <span className="text-[11px] text-slate-400">
              Clic en barra para filtrar
            </span>
          )}
        </div>

        <div className="h-64 w-full">
          {cultivoData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              Sin datos disponibles para este filtro
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cultivoData}
                margin={{ top: 24, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />
                <XAxis
                  dataKey="cultivo"
                  tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => Number(value).toLocaleString('es-HN')}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
                  formatter={(value) => [
                    `${Number(value).toLocaleString('es-HN')} t`,
                    'Toneladas producidas',
                  ]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                  itemStyle={{ color: '#fff' }}
                  labelStyle={{ color: '#cbd5e1', fontWeight: 600 }}
                />
                <Bar
                  dataKey="toneladas"
                  name="Toneladas"
                  radius={[6, 6, 0, 0]}
                  barSize={52}
                  onClick={handleCultivoClick}
                  className={onToggleFilter ? 'cursor-pointer' : ''}
                >
                  <LabelList
                    dataKey="toneladas"
                    position="top"
                    formatter={(value) =>
                      `${Number(value).toLocaleString('es-HN')} t`
                    }
                    style={{
                      fill: '#1e293b',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  />
                  {cultivoData.map((entry, index) => {
                    const baseColor =
                      CULTIVO_COLORS[index % CULTIVO_COLORS.length];
                    const hasSelection = selectedCultivos.length > 0;
                    const isSelected = selectedCultivos.includes(entry.cultivo);
                    return (
                      <Cell
                        key={entry.cultivo}
                        fill={baseColor}
                        fillOpacity={!hasSelection || isSelected ? 1 : 0.35}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Suma de Retraso (Horas) por Departamento */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 md:p-6 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Suma de Retraso (Horas) por Departamento
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Horas acumuladas de demora en rutas (color por departamento)
            </p>
          </div>
          {onToggleFilter && (
            <span className="text-[11px] text-slate-400">
              Clic en barra para filtrar
            </span>
          )}
        </div>

        <div className="w-full overflow-y-auto max-h-72">
          {deptoData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              Sin datos disponibles para este filtro
            </div>
          ) : (
            <div style={{ height: `${chartHeightDeptos}px` }} className="w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={deptoData}
                  layout="vertical"
                  margin={{ top: 4, right: 72, left: 8, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="departamento"
                    width={105}
                    tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
                    formatter={(value) => [
                      `${Number(value).toFixed(2)} hrs`,
                      'Retraso acumulado',
                    ]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                    itemStyle={{ color: '#fff' }}
                    labelStyle={{ color: '#cbd5e1', fontWeight: 600 }}
                  />
                  <Bar
                    dataKey="retraso"
                    name="Retraso (Horas)"
                    radius={[0, 6, 6, 0]}
                    barSize={20}
                    onClick={handleDeptoClick}
                    className={onToggleFilter ? 'cursor-pointer' : ''}
                  >
                    <LabelList
                      dataKey="retraso"
                      position="right"
                      formatter={(value) => `${Number(value).toFixed(2)} hrs`}
                      style={{
                        fill: '#1e293b',
                        fontSize: '11px',
                        fontWeight: 600,
                      }}
                    />
                    {deptoData.map((entry, index) => {
                      const baseColor = getDeptoColor(entry.departamento, index);
                      const hasSelection = selectedDeptos.length > 0;
                      const isSelected = selectedDeptos.includes(
                        entry.departamento
                      );
                      return (
                        <Cell
                          key={entry.departamento}
                          fill={baseColor}
                          fillOpacity={!hasSelection || isSelected ? 1 : 0.35}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BottomBreakdown;
