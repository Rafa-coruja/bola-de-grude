import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { CustomOrderItem, SiteContent } from '../../types/siteContent';
import { WEEKDAY_NAMES_SHORT } from '../../utils/formatters';
import { ImageUploadField } from './ImageUploadField';

interface AdminOrdersTabsProps {
  activeSubTab: 'bolos' | 'docinhos' | 'categorias' | 'regras';
  orders: SiteContent['ordersSection'];
  onChange: (nextOrders: SiteContent['ordersSection']) => void;
}

const inputClass =
  'w-full rounded-xl border border-[#2c1e16]/15 bg-white px-3.5 py-2.5 text-sm text-[#2c1e16] focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/15';
const labelClass = 'block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/75 mb-1';

export function AdminOrdersTabs({ activeSubTab, orders, onChange }: AdminOrdersTabsProps) {
  /* ---------------- ABA BOLOS ---------------- */
  if (activeSubTab === 'bolos') {
    return (
      <div className="space-y-8">
        {/* Cabeçalho da seção e toggle */}
        <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-[#2c1e16]">
                Cabeçalho da Central de Encomendas &amp; Menu Festa (Bolos)
              </h3>
              <p className="text-xs text-[#65554a]">
                Edite títulos, tamanhos, preços por fruta, massas, recheios e coberturas.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#faf8f5] px-4 py-2 text-xs font-bold text-[#2c1e16]">
              <input
                type="checkbox"
                checked={orders.enableCakeBuilder}
                onChange={(e) => onChange({ ...orders, enableCakeBuilder: e.target.checked })}
                className="h-4 w-4 accent-[#0a5f6c]"
              />
              <span>Exibir aba “Bolos de Festa”</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Etiqueta superior</label>
              <input
                type="text"
                value={orders.kicker}
                onChange={(e) => onChange({ ...orders, kicker: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Título da seção</label>
              <input
                type="text"
                value={orders.title}
                onChange={(e) => onChange({ ...orders, title: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Subtítulo</label>
            <textarea
              rows={2}
              value={orders.subtitle}
              onChange={(e) => onChange({ ...orders, subtitle: e.target.value })}
              className={inputClass}
            />
          </div>

          <ImageUploadField
            label="Foto de capa da categoria Bolos de Festa"
            value={orders.cakeCoverImage ?? '/images/encomendas/bolo-festa.webp'}
            folder="encomendas"
            aspectHint="Quadrada ou horizontal (ex.: 800×800)"
            onChange={(url) => onChange({ ...orders, cakeCoverImage: url })}
          />
        </div>

        {/* 1º Passo: Tamanhos & Preços */}
        <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold text-[#2c1e16]">
              1º Passo • Tamanhos &amp; Tabela de Preços
            </h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...orders,
                  cakeSizes: [
                    ...orders.cakeSizes,
                    {
                      id: `size-${Date.now()}`,
                      label: 'Novo Tamanho',
                      aro: '22 cm',
                      pesoAproximado: '4 kg',
                      fatias: '25 a 28 fatias',
                      priceSemFruta: 260,
                      priceMorango: 310,
                      priceAbacaxi: 280,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0a5f6c] px-4 py-2 text-xs font-bold text-white hover:bg-[#074953]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Adicionar tamanho</span>
            </button>
          </div>

          <div className="space-y-4">
            {orders.cakeSizes.map((size, idx) => (
              <div
                key={size.id}
                className="rounded-2xl border border-[#2c1e16]/10 bg-[#faf8f5] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#0a5f6c]">
                    {size.label || `Tamanho #${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...orders,
                        cakeSizes: orders.cakeSizes.filter((s) => s.id !== size.id),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Excluir</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className={labelClass}>Nome</label>
                    <input
                      type="text"
                      value={size.label}
                      onChange={(e) => {
                        const next = [...orders.cakeSizes];
                        next[idx] = { ...size, label: e.target.value };
                        onChange({ ...orders, cakeSizes: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Aro</label>
                    <input
                      type="text"
                      value={size.aro}
                      onChange={(e) => {
                        const next = [...orders.cakeSizes];
                        next[idx] = { ...size, aro: e.target.value };
                        onChange({ ...orders, cakeSizes: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Peso aprox.</label>
                    <input
                      type="text"
                      value={size.pesoAproximado}
                      onChange={(e) => {
                        const next = [...orders.cakeSizes];
                        next[idx] = { ...size, pesoAproximado: e.target.value };
                        onChange({ ...orders, cakeSizes: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Qtd. Fatias</label>
                    <input
                      type="text"
                      value={size.fatias}
                      onChange={(e) => {
                        const next = [...orders.cakeSizes];
                        next[idx] = { ...size, fatias: e.target.value };
                        onChange({ ...orders, cakeSizes: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Preço Sem Fruta (R$)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={size.priceSemFruta}
                      onChange={(e) => {
                        const next = [...orders.cakeSizes];
                        next[idx] = { ...size, priceSemFruta: Number(e.target.value) || 0 };
                        onChange({ ...orders, cakeSizes: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Preço Com Morango (R$)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={size.priceMorango}
                      onChange={(e) => {
                        const next = [...orders.cakeSizes];
                        next[idx] = { ...size, priceMorango: Number(e.target.value) || 0 };
                        onChange({ ...orders, cakeSizes: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Preço Com Abacaxi (R$)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={size.priceAbacaxi}
                      onChange={(e) => {
                        const next = [...orders.cakeSizes];
                        next[idx] = { ...size, priceAbacaxi: Number(e.target.value) || 0 };
                        onChange({ ...orders, cakeSizes: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2º Passo: Massas */}
        <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#2c1e16]">2º Passo • Massas Disponíveis</h3>
            <button
              type="button"
              onClick={() => onChange({ ...orders, cakeBatters: [...orders.cakeBatters, 'Nova Massa'] })}
              className="inline-flex items-center gap-1 rounded-full bg-[#0a5f6c] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Adicionar</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {orders.cakeBatters.map((batter, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={batter}
                  onChange={(e) => {
                    const next = [...orders.cakeBatters];
                    next[idx] = e.target.value;
                    onChange({ ...orders, cakeBatters: next });
                  }}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...orders,
                      cakeBatters: orders.cakeBatters.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-xl p-2.5 text-red-700 hover:bg-red-50"
                  aria-label="Excluir massa"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 3º Passo: Recheios */}
        <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-[#2c1e16]">3º Passo • Recheios</h3>
              <p className="text-xs text-[#65554a]">
                Marque “Não combina (*)” nos recheios exclusivos que não podem ser misturados.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...orders,
                  cakeFillings: [
                    ...orders.cakeFillings,
                    { id: `fill-${Date.now()}`, name: 'Novo Recheio', cannotCombine: false },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-full bg-[#0a5f6c] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Adicionar recheio</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {orders.cakeFillings.map((filling, idx) => (
              <div
                key={filling.id}
                className="flex items-center gap-2 rounded-2xl border border-[#2c1e16]/10 bg-[#faf8f5] p-2.5"
              >
                <input
                  type="text"
                  value={filling.name}
                  onChange={(e) => {
                    const next = [...orders.cakeFillings];
                    next[idx] = { ...filling, name: e.target.value };
                    onChange({ ...orders, cakeFillings: next });
                  }}
                  className={inputClass}
                />
                <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-bold text-[#2c1e16]">
                  <input
                    type="checkbox"
                    checked={filling.cannotCombine}
                    onChange={(e) => {
                      const next = [...orders.cakeFillings];
                      next[idx] = { ...filling, cannotCombine: e.target.checked };
                      onChange({ ...orders, cakeFillings: next });
                    }}
                    className="h-4 w-4 accent-[#c59b27]"
                  />
                  <span>(*)</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...orders,
                      cakeFillings: orders.cakeFillings.filter((f) => f.id !== filling.id),
                    })
                  }
                  className="rounded-xl p-2 text-red-700 hover:bg-red-50"
                  aria-label="Excluir recheio"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 4º Passo: Coberturas */}
        <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#2c1e16]">4º Passo • Coberturas</h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...orders,
                  cakeFrostings: [
                    ...orders.cakeFrostings,
                    { id: `frost-${Date.now()}`, name: 'Nova Cobertura' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-full bg-[#0a5f6c] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Adicionar</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {orders.cakeFrostings.map((frost, idx) => (
              <div key={frost.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={frost.name}
                  onChange={(e) => {
                    const next = [...orders.cakeFrostings];
                    next[idx] = { ...frost, name: e.target.value };
                    onChange({ ...orders, cakeFrostings: next });
                  }}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...orders,
                      cakeFrostings: orders.cakeFrostings.filter((f) => f.id !== frost.id),
                    })
                  }
                  className="rounded-xl p-2.5 text-red-700 hover:bg-red-50"
                  aria-label="Excluir cobertura"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- ABA DOCINHOS & PIPOCA ---------------- */
  if (activeSubTab === 'docinhos') {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-[#2c1e16]">
                Docinhos de Festa (Brigadeiros)
              </h3>
              <p className="text-xs text-[#65554a]">
                Edite sabores e valores totais para pacotes de 25, 50 e 100 unidades.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#faf8f5] px-4 py-2 text-xs font-bold text-[#2c1e16]">
                <input
                  type="checkbox"
                  checked={orders.enablePartySweets}
                  onChange={(e) => onChange({ ...orders, enablePartySweets: e.target.checked })}
                  className="h-4 w-4 accent-[#0a5f6c]"
                />
                <span>Exibir aba “Docinhos &amp; Pipoca”</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...orders,
                    partySweetTiers: [
                      ...orders.partySweetTiers,
                      {
                        id: `tier-${Date.now()}`,
                        name: 'Nova Linha de Docinhos',
                        flavors: 'Descreva os sabores disponíveis...',
                        price25: 70,
                        price50: 130,
                        price100: 230,
                        image: '/images/produtos/brigadeiros.jpg',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full bg-[#0a5f6c] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nova linha</span>
              </button>
            </div>
          </div>

          <ImageUploadField
            label="Foto de capa da categoria Docinhos & Pipoca"
            value={orders.sweetsCoverImage ?? '/images/encomendas/caixa-brigadeiros.webp'}
            folder="encomendas"
            aspectHint="Quadrada 1:1 (ex.: 800×800)"
            onChange={(url) => onChange({ ...orders, sweetsCoverImage: url })}
          />

          <div className="space-y-4">
            {orders.partySweetTiers.map((tier, idx) => (
              <div
                key={tier.id}
                className="rounded-2xl border border-[#2c1e16]/10 bg-[#faf8f5] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#0a5f6c]">
                    {tier.name}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...orders,
                        partySweetTiers: orders.partySweetTiers.filter((t) => t.id !== tier.id),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Excluir linha</span>
                  </button>
                </div>

                <ImageUploadField
                  label="Foto desta linha de docinhos"
                  value={tier.image ?? '/images/produtos/brigadeiros.jpg'}
                  folder="encomendas"
                  aspectHint="Quadrada 1:1"
                  onChange={(url) => {
                    const next = [...orders.partySweetTiers];
                    next[idx] = { ...tier, image: url };
                    onChange({ ...orders, partySweetTiers: next });
                  }}
                />

                <div>
                  <label className={labelClass}>Nome da linha</label>
                  <input
                    type="text"
                    value={tier.name}
                    onChange={(e) => {
                      const next = [...orders.partySweetTiers];
                      next[idx] = { ...tier, name: e.target.value };
                      onChange({ ...orders, partySweetTiers: next });
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Sabores incluídos</label>
                  <textarea
                    rows={2}
                    value={tier.flavors}
                    onChange={(e) => {
                      const next = [...orders.partySweetTiers];
                      next[idx] = { ...tier, flavors: e.target.value };
                      onChange({ ...orders, partySweetTiers: next });
                    }}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Total 25 un. (R$)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={tier.price25}
                      onChange={(e) => {
                        const next = [...orders.partySweetTiers];
                        next[idx] = { ...tier, price25: Number(e.target.value) || 0 };
                        onChange({ ...orders, partySweetTiers: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Total 50 un. (R$)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={tier.price50}
                      onChange={(e) => {
                        const next = [...orders.partySweetTiers];
                        next[idx] = { ...tier, price50: Number(e.target.value) || 0 };
                        onChange({ ...orders, partySweetTiers: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Total 100 un. (R$)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={tier.price100}
                      onChange={(e) => {
                        const next = [...orders.partySweetTiers];
                        next[idx] = { ...tier, price100: Number(e.target.value) || 0 };
                        onChange({ ...orders, partySweetTiers: next });
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mini Pipoca Gourmet */}
        <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#2c1e16]">Mini Pipoca Gourmet</h3>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#faf8f5] px-4 py-2 text-xs font-bold text-[#2c1e16]">
              <input
                type="checkbox"
                checked={orders.miniPopcorn.enabled}
                onChange={(e) =>
                  onChange({
                    ...orders,
                    miniPopcorn: { ...orders.miniPopcorn, enabled: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#0a5f6c]"
              />
              <span>Ativo no formulário</span>
            </label>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Nome</label>
              <input
                type="text"
                value={orders.miniPopcorn.name}
                onChange={(e) =>
                  onChange({
                    ...orders,
                    miniPopcorn: { ...orders.miniPopcorn, name: e.target.value },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Preço por unidade (R$)</label>
              <input
                type="number"
                step="0.5"
                value={orders.miniPopcorn.unitPrice}
                onChange={(e) =>
                  onChange({
                    ...orders,
                    miniPopcorn: {
                      ...orders.miniPopcorn,
                      unitPrice: Number(e.target.value) || 0,
                    },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Quantidade mínima</label>
              <input
                type="number"
                value={orders.miniPopcorn.minQty}
                onChange={(e) =>
                  onChange({
                    ...orders,
                    miniPopcorn: {
                      ...orders.miniPopcorn,
                      minQty: Math.max(1, Number(e.target.value) || 1),
                    },
                  })
                }
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Descrição curta</label>
            <input
              type="text"
              value={orders.miniPopcorn.description}
              onChange={(e) =>
                onChange({
                  ...orders,
                  miniPopcorn: { ...orders.miniPopcorn, description: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <ImageUploadField
            label="Foto da Mini Pipoca Gourmet"
            value={orders.miniPopcorn.image ?? '/images/produtos/palha-italiana.jpg'}
            folder="encomendas"
            aspectHint="Quadrada 1:1"
            onChange={(url) =>
              onChange({
                ...orders,
                miniPopcorn: { ...orders.miniPopcorn, image: url },
              })
            }
          />
        </div>
      </div>
    );
  }

  /* ---------------- ABA OUTRAS CATEGORIAS (EDITAR / ADICIONAR / EXCLUIR) ---------------- */
  if (activeSubTab === 'categorias') {
    function moveCategory(index: number, delta: -1 | 1) {
      const targetIdx = index + delta;
      if (targetIdx < 0 || targetIdx >= orders.customCategories.length) return;
      const next = [...orders.customCategories];
      const [item] = next.splice(index, 1);
      next.splice(targetIdx, 0, item);
      onChange({ ...orders, customCategories: next });
    }

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#2c1e16]/10 bg-white p-5">
          <div>
            <h3 className="text-lg font-semibold text-[#2c1e16]">
              Tortas Inteiras, Caixas de Presente, Sazonais &amp; Outras Categorias
            </h3>
            <p className="text-xs text-[#65554a]">
              Adicione, edite, reordene, marque se está disponível no site e gerencie as fotos,
              descrições, preços e tamanhos de cada produto.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...orders,
                customCategories: [
                  ...orders.customCategories,
                  {
                    id: `cat-${Date.now()}`,
                    name: 'Nova Categoria',
                    description: 'Descrição breve exibida para o cliente.',
                    pickupOnly: false,
                    enabled: true,
                    coverImage: '/images/encomendas/torta-morango.webp',
                    items: ['Produto Exemplo 1'],
                    visualItems: [
                      {
                        id: `item-${Date.now()}`,
                        name: 'Produto Exemplo 1',
                        description: 'Descrição apetitosa do produto.',
                        image: '/images/encomendas/torta-morango.webp',
                      },
                    ],
                    sizes: ['Pequeno', 'Médio', 'Grande'],
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0a5f6c] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#074953]"
          >
            <Plus className="h-4 w-4" />
            <span>Nova categoria</span>
          </button>
        </div>

        {orders.customCategories.map((cat, idx) => {
          const isAvailable = cat.enabled !== false;
          return (
          <div
            key={cat.id}
            className={`rounded-3xl border p-5 sm:p-6 space-y-4 transition ${
              isAvailable
                ? 'border-[#2c1e16]/10 bg-white'
                : 'border-dashed border-[#2c1e16]/25 bg-[#faf8f5]/85'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2c1e16]/8 pb-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`text-sm font-extrabold ${isAvailable ? 'text-[#0a5f6c]' : 'text-[#65554a]'}`}>
                  {cat.name}
                </span>
                <label
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold transition ${
                    isAvailable
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-[#2c1e16]/15 bg-white text-[#65554a]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => {
                      const next = [...orders.customCategories];
                      next[idx] = { ...cat, enabled: e.target.checked };
                      onChange({ ...orders, customCategories: next });
                    }}
                    className="h-3.5 w-3.5 accent-[#0a5f6c]"
                  />
                  <span>{isAvailable ? 'Disponível' : 'Indisponível (oculta no site)'}</span>
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveCategory(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-[#2c1e16]/12 p-1.5 text-[#2c1e16] disabled:opacity-30"
                  title="Mover para cima"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveCategory(idx, 1)}
                  disabled={idx === orders.customCategories.length - 1}
                  className="rounded-lg border border-[#2c1e16]/12 p-1.5 text-[#2c1e16] disabled:opacity-30"
                  title="Mover para baixo"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...orders,
                      customCategories: orders.customCategories.filter((c) => c.id !== cat.id),
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Excluir categoria</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Nome da categoria</label>
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) => {
                    const next = [...orders.customCategories];
                    next[idx] = { ...cat, name: e.target.value };
                    onChange({ ...orders, customCategories: next });
                  }}
                  className={inputClass}
                />
              </div>
              <div className="flex items-end">
                <label className="inline-flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[#2c1e16]/12 bg-[#faf8f5] px-4 py-2.5 text-xs font-bold text-[#2c1e16]">
                  <input
                    type="checkbox"
                    checked={cat.pickupOnly}
                    onChange={(e) => {
                      const next = [...orders.customCategories];
                      next[idx] = { ...cat, pickupOnly: e.target.checked };
                      onChange({ ...orders, customCategories: next });
                    }}
                    className="h-4 w-4 accent-[#0a5f6c]"
                  />
                  <span>Apenas retirada na loja (bloqueia entrega)</span>
                </label>
              </div>
            </div>

            <div>
              <label className={labelClass}>Descrição breve</label>
              <input
                type="text"
                value={cat.description}
                onChange={(e) => {
                  const next = [...orders.customCategories];
                  next[idx] = { ...cat, description: e.target.value };
                  onChange({ ...orders, customCategories: next });
                }}
                className={inputClass}
              />
            </div>

            <ImageUploadField
              label="Foto de capa da categoria (aparece nas ondas e na vitrine)"
              value={cat.coverImage ?? '/images/encomendas/torta-morango.webp'}
              folder="encomendas"
              aspectHint="Quadrada 1:1 (ex.: 800×800)"
              onChange={(url) => {
                const next = [...orders.customCategories];
                next[idx] = { ...cat, coverImage: url };
                onChange({ ...orders, customCategories: next });
              }}
            />

            <div>
              <label className={labelClass}>Tamanhos / Quantidades sugeridas (1 por linha)</label>
              <textarea
                rows={3}
                value={cat.sizes.join('\n')}
                onChange={(e) => {
                  const next = [...orders.customCategories];
                  next[idx] = {
                    ...cat,
                    sizes: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  onChange({ ...orders, customCategories: next });
                }}
                className={inputClass}
              />
            </div>

            {/* Lista visual de produtos/sabores da categoria */}
            <div className="border-t border-[#2c1e16]/8 pt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                    Produtos / Sabores desta categoria ({(cat.visualItems ?? []).length})
                  </h4>
                  <p className="text-[11px] text-[#65554a]">
                    Cada item aparece com foto, descrição e preço (se informado) no catálogo visual.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const currentVisual: CustomOrderItem[] =
                      cat.visualItems && cat.visualItems.length > 0
                        ? cat.visualItems
                        : cat.items.map((name, i) => ({
                            id: `${cat.id}-item-${i}`,
                            name,
                            image: cat.coverImage || '/images/encomendas/torta-morango.webp',
                          }));
                    const nextVisual: CustomOrderItem[] = [
                      ...currentVisual,
                      {
                        id: `item-${Date.now()}`,
                        name: 'Novo Sabor / Produto',
                        description: '',
                        image: cat.coverImage || '/images/encomendas/torta-morango.webp',
                      },
                    ];
                    const next = [...orders.customCategories];
                    next[idx] = {
                      ...cat,
                      visualItems: nextVisual,
                      items: nextVisual.map((v) => v.name),
                    };
                    onChange({ ...orders, customCategories: next });
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0a5f6c] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#074953]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Adicionar produto</span>
                </button>
              </div>

              <div className="space-y-3">
                {(cat.visualItems && cat.visualItems.length > 0
                  ? cat.visualItems
                  : (cat.items.map((name, i) => ({
                      id: `${cat.id}-item-${i}`,
                      name,
                      description: '',
                      image: cat.coverImage || '/images/encomendas/torta-morango.webp',
                    })) as CustomOrderItem[])
                ).map((item, itemIdx, list) => {
                  const updateItem = (patch: Partial<CustomOrderItem>) => {
                    const nextVisual = [...list];
                    nextVisual[itemIdx] = { ...item, ...patch };
                    const next = [...orders.customCategories];
                    next[idx] = {
                      ...cat,
                      visualItems: nextVisual,
                      items: nextVisual.map((v) => v.name),
                    };
                    onChange({ ...orders, customCategories: next });
                  };
                  const removeItem = () => {
                    const nextVisual = list.filter((v) => v.id !== item.id);
                    const next = [...orders.customCategories];
                    next[idx] = {
                      ...cat,
                      visualItems: nextVisual,
                      items: nextVisual.map((v) => v.name),
                    };
                    onChange({ ...orders, customCategories: next });
                  };
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#2c1e16]/10 bg-[#faf8f5] p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0a5f6c]">
                          Produto #{itemIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={removeItem}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remover</span>
                        </button>
                      </div>

                      <ImageUploadField
                        label="Foto do produto"
                        value={item.image ?? cat.coverImage ?? '/images/encomendas/torta-morango.webp'}
                        folder="encomendas"
                        aspectHint="Quadrada 1:1"
                        onChange={(url) => updateItem({ image: url })}
                      />

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Nome do produto / sabor</label>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateItem({ name: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Preço base R$ (opcional)</label>
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            value={item.price ?? ''}
                            placeholder="Sob consulta"
                            onChange={(e) => {
                              const raw = e.target.value.trim();
                              updateItem({
                                price: raw === '' ? undefined : Math.max(0, Number(raw) || 0),
                              });
                            }}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Descrição curta (opcional)</label>
                        <input
                          type="text"
                          value={item.description ?? ''}
                          placeholder="Ex.: Morangos frescos, creme de Ninho e camadas de Nutella..."
                          onChange={(e) => updateItem({ description: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          );
        })}
      </div>
    );
  }

  /* ---------------- ABA REGRAS DE ENCOMENDA ---------------- */
  const { rules } = orders;
  function toggleBlockedDay(dayIndex: number) {
    const exists = rules.blockedWeekdays.includes(dayIndex);
    const nextDays = exists
      ? rules.blockedWeekdays.filter((d) => d !== dayIndex)
      : [...rules.blockedWeekdays, dayIndex].sort((a, b) => a - b);
    onChange({ ...orders, rules: { ...rules, blockedWeekdays: nextDays } });
  }

  return (
    <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-[#2c1e16]">Regras Oficiais de Encomenda</h3>
        <p className="text-xs text-[#65554a]">
          Controle antecedência mínima, dias bloqueados no calendário, percentual de sinal e avisos.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Antecedência mínima (dias)</label>
          <input
            type="number"
            min={0}
            value={rules.minAdvanceDays}
            onChange={(e) =>
              onChange({
                ...orders,
                rules: { ...rules, minAdvanceDays: Math.max(0, Number(e.target.value) || 0) },
              })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Percentual de sinal para confirmação (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            value={rules.depositPercent}
            onChange={(e) =>
              onChange({
                ...orders,
                rules: {
                  ...rules,
                  depositPercent: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                },
              })
            }
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Dias da semana bloqueados para encomendas</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {WEEKDAY_NAMES_SHORT.map((name, dayIdx) => {
            const blocked = rules.blockedWeekdays.includes(dayIdx);
            return (
              <button
                key={name}
                type="button"
                onClick={() => toggleBlockedDay(dayIdx)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  blocked
                    ? 'bg-red-600 text-white'
                    : 'border border-[#2c1e16]/15 bg-[#faf8f5] text-[#2c1e16]'
                }`}
              >
                {name} {blocked ? '(Bloqueado)' : ''}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className={labelClass}>Lista “Informações Importantes” (1 aviso por linha)</label>
        <textarea
          rows={6}
          value={rules.importantNotes.join('\n')}
          onChange={(e) =>
            onChange({
              ...orders,
              rules: {
                ...rules,
                importantNotes: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              },
            })
          }
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className={labelClass}>Nota sobre peso e fatias (Guia de Tamanhos)</label>
          <input
            type="text"
            value={rules.cakeSizeFootnote}
            onChange={(e) =>
              onChange({ ...orders, rules: { ...rules, cakeSizeFootnote: e.target.value } })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Nota sobre decoração padrão</label>
          <input
            type="text"
            value={rules.cakeDecorationNote}
            onChange={(e) =>
              onChange({ ...orders, rules: { ...rules, cakeDecorationNote: e.target.value } })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Aviso de retirada exclusiva para bolos/tortas</label>
          <input
            type="text"
            value={rules.cakePickupOnlyNote}
            onChange={(e) =>
              onChange({ ...orders, rules: { ...rules, cakePickupOnlyNote: e.target.value } })
            }
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}
