/**
 * "Check SIP values" for mutual funds and SIPs using official AMFI daily NAVs.
 *
 * Like HoldingsPanel for stocks, NAVs are only fetched when the user clicks
 * the button so nothing on screen is silently stale. Units are estimated from
 * each instalment's allotment-day NAV unless exact units were recorded.
 */
import { useState } from 'react';
import { investmentApi } from '@/api';
import { errorMessage } from '@/api/http';
import { useServiceNotice } from '@/context/StatusContext';
import { InlineNotice } from '@/components/ui/Notices';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/States';
import { TrendIcon } from '@/components/ui/Icons';
import { formatDay, formatMoney } from '@/lib/format';
import type { Range, SipValuationResponse } from '@/types';

export function SipValuationPanel({
  range,
  hasMutualFunds
}: {
  range: Range;
  hasMutualFunds: boolean;
}) {
  const [data, setData] = useState<SipValuationResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const serviceNotice = useServiceNotice('prices');

  const load = async () => {
    setBusy(true);
    setError(null);
    try {
      setData(await investmentApi.sipValuation(range));
    } catch (err) {
      setError(errorMessage(err, 'Could not fetch mutual fund NAVs right now.'));
    } finally {
      setBusy(false);
    }
  };

  const totals = data?.totals;
  const currency = totals?.currency || 'INR';
  const money = (value: number) => formatMoney(value, currency);

  return (
    <Card
      title="How your SIPs and mutual funds are doing"
      description={
        hasMutualFunds
          ? 'Live AMFI daily NAVs compared against your realised SIP and mutual fund contributions.'
          : 'Record a SIP or mutual fund contribution with its fund name to check live NAV value and XIRR.'
      }
      action={
        <button
          type="button"
          className="btn-ghost shrink-0"
          onClick={() => void load()}
          disabled={busy || !hasMutualFunds || Boolean(serviceNotice)}
        >
          {busy ? <Spinner className="h-4 w-4" /> : <TrendIcon className="h-4 w-4" />}
          {busy ? 'Checking' : data ? 'Refresh SIP values' : 'Check SIP values'}
        </button>
      }
      className="mb-6"
    >
      {serviceNotice && (
        <div className="mb-3">
          <InlineNotice message={serviceNotice} />
        </div>
      )}
      {error && (
        <p className="rounded-xl border border-expense/25 bg-expense/5 px-3 py-2 text-sm text-ink">
          {error}
        </p>
      )}

      {!data && !error && !serviceNotice && (
        <p className="text-sm text-muted">
          {hasMutualFunds
            ? 'Uses official AMFI daily NAVs (Direct Plan Growth by default) to estimate allotted units, current value, profit or loss and XIRR.'
            : 'Add a successful SIP, mutual fund or liquid fund contribution with a fund name such as "Parag Parikh Flexi Cap".'}
        </p>
      )}

      {data && !error && (
        <>
          {totals && totals.counted > 0 && (
            <div className="mb-4 grid grid-cols-1 gap-4 rounded-xl border border-line bg-canvas p-4 sm:grid-cols-2 lg:grid-cols-5">
              <Figure label="Invested" value={money(totals.invested)} />
              <Figure label="Worth now" value={money(totals.value)} />
              <Figure
                label={totals.change >= 0 ? 'Profit' : 'Loss'}
                value={money(Math.abs(totals.change))}
                tone={toneOf(totals.change)}
              />
              <Figure
                label="Return"
                value={`${totals.change >= 0 ? '+' : '-'}${Math.abs(totals.changePercent)}%`}
                tone={toneOf(totals.change)}
              />
              <Figure
                label="Est. XIRR"
                value={
                  totals.xirr !== null
                    ? `${totals.xirr >= 0 ? '+' : '-'}${Math.abs(totals.xirr)}%`
                    : 'Too early'
                }
                tone={totals.xirr !== null ? toneOf(totals.xirr) : undefined}
              />
            </div>
          )}

          {data.funds.length === 0 ? (
            <p className="text-sm text-muted">No realised SIP or mutual fund entries in this period.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.funds.map((fund) => (
                <li key={fund.key} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-ink">{fund.name}</p>
                      {fund.schemeCode && (
                        <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-normal text-muted">
                          AMFI {fund.schemeCode}
                        </span>
                      )}
                    </div>
                    {fund.schemeName && fund.schemeName !== fund.name && (
                      <p className="truncate text-xs text-muted">{fund.schemeName}</p>
                    )}
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {fund.instalments} instalment{fund.instalments === 1 ? '' : 's'} · Invested{' '}
                      {money(fund.invested)}
                      {fund.priced && fund.units !== null && (
                        <>
                          {' '}
                          · {fund.units.toFixed(2)} units
                          {fund.unitsEstimated ? ' (est.)' : ''}
                          {fund.avgNav !== null ? ` · avg NAV ${fund.avgNav.toFixed(2)}` : ''}
                        </>
                      )}
                    </p>
                  </div>

                  {fund.priced && fund.value !== null && fund.change !== null ? (
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-medium text-ink">{money(fund.value)}</p>
                      <p className={`text-xs font-medium ${toneOf(fund.change)}`}>
                        {fund.change >= 0 ? '+' : '-'}
                        {money(Math.abs(fund.change))} ({fund.change >= 0 ? '+' : '-'}
                        {Math.abs(fund.changePercent ?? 0)}%)
                        {fund.xirr !== null &&
                          ` · XIRR ${fund.xirr >= 0 ? '+' : '-'}${Math.abs(fund.xirr)}%`}
                      </p>
                      {fund.latestNav !== null && (
                        <p className="text-xs text-muted">
                          NAV {fund.latestNav.toFixed(2)}
                          {fund.latestNavDate ? ` (${formatDay(fund.latestNavDate)})` : ''}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="shrink-0 text-xs text-muted">
                      {fund.schemeCode
                        ? `No AMFI NAV found for code ${fund.schemeCode}`
                        : 'No AMFI scheme matched. Edit the fund name or add its AMFI code.'}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 space-y-1 text-xs text-muted">
            {totals && totals.unpriced > 0 && (
              <p>
                {totals.unpriced} fund{totals.unpriced === 1 ? '' : 's'} could not be matched to an
                AMFI scheme and {totals.unpriced === 1 ? 'is' : 'are'} left out of the totals.
              </p>
            )}
            <p>
              Checked {new Date(data.checkedAt).toLocaleTimeString()}. Uses official AMFI daily
              NAVs (Direct Growth by default). Estimated units are calculated from each
              instalment date's NAV and exclude stamp duty or exit loads.
            </p>
          </div>
        </>
      )}
    </Card>
  );
}

function Figure({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-0.5 text-lg font-semibold ${tone ?? 'text-ink'}`}>{value}</p>
    </div>
  );
}

const toneOf = (change: number) => (change >= 0 ? 'text-health' : 'text-expense');
