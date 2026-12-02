import { useState } from 'react';
import { agricolaData } from '../data/mocks';
import FilterBar from '../components/Dashboard/FilterBar';
import KpiRow from '../components/Dashboard/KpiRow';
import MainTrendChart from '../components/Dashboard/MainTrendChart';
import BottomBreakdown from '../components/Dashboard/BottomBreakdown';

function DashboardView() {
  const [filters, setFilters] = useState({
    departamentos: [],
    cultivos: [],
    ciclos: [],
  });

  function toggleFilter(categoria, valor) {
    if (!valor) return;
    setFilters((prev) => {
      const exists = prev[categoria].includes(valor);
      return {
        ...prev,
        [categoria]: exists
          ? prev[categoria].filter((item) => item !== valor)
          : [...prev[categoria], valor],
      };
    });
  }

  function clearFilters() {
    setFilters({
      departamentos: [],
      cultivos: [],
      ciclos: [],
    });
  }

  const filteredData = agricolaData.filter((item) => {
    const matchDepto =
      filters.departamentos.length === 0 ||
      filters.departamentos.includes(item.departamento);
    const matchCultivo =
      filters.cultivos.length === 0 ||
      filters.cultivos.includes(item.cultivo);
    const matchCiclo =
      filters.ciclos.length === 0 || filters.ciclos.includes(item.ciclo);

    return matchDepto && matchCultivo && matchCiclo;
  });

  const activeChips = [
    ...filters.departamentos.map((valor) => ({
      categoria: 'departamentos',
      etiqueta: `Depto: ${valor}`,
      valor,
    })),
    ...filters.cultivos.map((valor) => ({
      categoria: 'cultivos',
      etiqueta: `Cultivo: ${valor}`,
      valor,
    })),
    ...filters.ciclos.map((valor) => ({
      categoria: 'ciclos',
      etiqueta: `Ciclo: ${valor}`,
      valor,
    })),
  ];

  const activeFiltersCount = activeChips.length;

  const alcanceTexto =
    activeFiltersCount === 0
      ? 'Vista general (todos los registros)'
      : [
          filters.departamentos.length > 0
            ? filters.departamentos.join(', ')
            : null,
          filters.cultivos.length > 0 ? filters.cultivos.join(', ') : null,
          filters.ciclos.length > 0 ? filters.ciclos.join(', ') : null,
        ]
          .filter(Boolean)
          .join(' · ');

  const totalToneladas = filteredData.reduce(
    (acc, item) => acc + (Number(item.toneladasProducidas) || 0),
    0
  );
  const totalMeta = filteredData.reduce(
    (acc, item) => acc + (Number(item.metaToneladas) || 0),
    0
  );
  const cumplimientoMeta =
    totalMeta > 0 ? ((totalToneladas / totalMeta) * 100).toFixed(1) : '0.0';

  const cumplimientoNum = Number(cumplimientoMeta);
  const diferenciaMeta = (cumplimientoNum - 100).toFixed(1);
  const metaSuperada = cumplimientoNum > 100;

  return (
    <div className="space-y-4">
      <FilterBar
        filters={filters}
        onToggleFilter={toggleFilter}
        onClearFilters={clearFilters}
        totalCount={agricolaData.length}
        filteredCount={filteredData.length}
      />

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-4 py-2.5 text-xs shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-600">
              Filtros activos:
            </span>
            {activeChips.map((chip) => (
              <button
                key={`${chip.categoria}-${chip.valor}`}
                type="button"
                onClick={() => toggleFilter(chip.categoria, chip.valor)}
                title="Clic para quitar este filtro"
                className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 transition-all duration-150 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              >
                <span>{chip.etiqueta}</span>
                <span
                  aria-hidden="true"
                  className="text-sm leading-none font-semibold text-slate-400 transition-colors group-hover:text-rose-600"
                >
                  ×
                </span>
              </button>
            ))}

            {activeFiltersCount >= 2 && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer"
              >
                Restablecer filtros
              </button>
            )}
          </div>

          <span className="text-[11px] text-slate-400">
            Clic en × para quitar un filtro · Se combinan las categorías elegidas
          </span>
        </div>
      )}

      {filteredData.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">Resumen:</span>
            <span>
              Meta al{' '}
              <span
                className={`font-bold ${
                  cumplimientoNum >= 95
                    ? 'text-emerald-600'
                    : 'text-amber-600'
                }`}
              >
                {cumplimientoMeta}%
              </span>{' '}
              en {filteredData.length}{' '}
              {filteredData.length === 1 ? 'registro' : 'registros'}
            </span>

            {metaSuperada && (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                Meta superada (+{diferenciaMeta}%)
              </span>
            )}
          </div>

          <span className="text-xs text-slate-500">{alcanceTexto}</span>
        </div>
      )}

      {filteredData.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-2xs">
          <p className="text-lg font-semibold text-slate-800">
            No hay registros para esta combinación de filtros
          </p>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Quita alguno de los filtros activos haciendo clic en su etiqueta{' '}
            <span className="font-semibold text-slate-700">×</span> o
            restablece la vista general.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 cursor-pointer"
          >
            Restablecer vista general
          </button>
        </div>
      ) : (
        <>
          <KpiRow data={filteredData} />
          <MainTrendChart data={filteredData} />
          <BottomBreakdown
            data={filteredData}
            filters={filters}
            onToggleFilter={toggleFilter}
          />
        </>
      )}
    </div>
  );
}

export default DashboardView;
