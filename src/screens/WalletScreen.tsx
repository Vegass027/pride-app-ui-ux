import { useMemo, useState } from "react";
import { money, plural, shortDate } from "../lib/format";
import {
  DEPOSIT_FEE,
  SUBSCRIPTION_DUE,
  TXN_LABEL,
  priceForPosition,
  splitFine,
  type Txn,
} from "../data/mock";
import { useApp } from "../state/app";
import { Panel, PanelHead, ScreenTitle } from "../components/ui/Surface";
import { Segmented } from "../components/ui/Segmented";
import { Button, LinkAction } from "../components/ui/Button";
import { TickMeter } from "../components/ui/Meter";
import { NumberRoll } from "../components/ui/NumberRoll";
import { EmptyState } from "../components/ui/EmptyState";
import { SplitBar } from "../components/SplitBar";
import { Mark, type MarkKey } from "../components/ui/Glyph";
import { DataList, DataRow, MetricRow } from "../components/ui/Data";

type Ledger = "all" | "out" | "in";

const TXN_MARK: Record<Txn["kind"], MarkKey> = {
  fine: "fine",
  topup: "topup",
  subscription: "subscription",
  prize: "prize",
  catch: "catch",
  waived: "waived",
};

export function WalletScreen() {
  const {
    joinedClubs,
    deposit,
    activeClub,
    monthlyTotal,
    txns,
    earned,
    prizes,
    fined,
    exposure,
    subscriptionDaysLeft,
    subscriptionExpired,
    openSheet,
  } = useApp();
  const [ledger, setLedger] = useState<Ledger>("all");

  const covered = Math.floor(deposit / Math.max(1, activeClub.fine));
  const low = covered <= 2;
  const split = splitFine(activeClub.fine, activeClub.catcherShare);
  const withdrawable = Math.round(deposit * (1 - DEPOSIT_FEE));

  const rows = useMemo(() => {
    if (ledger === "out") return txns.filter((t) => t.amount < 0);
    if (ledger === "in") return txns.filter((t) => t.amount > 0);
    return txns;
  }, [ledger, txns]);

  return (
    <div className="space-y-3.5">
      <ScreenTitle title="Кошелёк" note="Депозит — единственный реальный счёт" />

      <Panel tone={low ? "flare" : "leaf"}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Mark name="deposit" size={14} tone={low ? "flare" : "ink3"} />
              <span className="field-label">депозит</span>
            </div>
            <NumberRoll
              value={money(deposit)}
              className={`mt-2 block text-4xl font-medium tracking-tightest ${
                low ? "text-flare" : "text-ink"
              }`}
            />
          </div>
          <div className="shrink-0 text-right">
            <div className={`num text-lg font-medium ${exposure > deposit ? "text-flare" : "text-ink-2"}`}>
              {money(exposure)}
            </div>
            <div className="field-label mt-1.5">на кону сегодня</div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <TickMeter total={12} filled={covered} tone={low ? "flare" : "moss"} />
          <span className="num shrink-0 text-sm text-ink-2">
            {plural(covered, "штраф", "штрафа", "штрафов")}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          <Button
            variant="primary"
            block
            icon={<Mark name="topup" size={17} tone="current" />}
            onClick={() => openSheet({ kind: "topup" })}
          >
            Пополнить
          </Button>
          <Button
            variant="secondary"
            icon={<Mark name="withdraw" size={17} tone="current" />}
            disabled
            title="Вывод откроется после первого закрытого сезона"
          >
            Вывести
          </Button>
        </div>
        <p className="mt-2.5 flex items-center gap-1.5 text-sm text-ink-3">
          <Mark name="withdraw" size={13} tone="ink3" />
          к выводу {money(withdrawable)} после вычета {Math.round(DEPOSIT_FEE * 100)}%
        </p>
      </Panel>

      {/* The deposit is now a two-way account, so the two directions get equal weight. */}
      <MetricRow
        items={[
          { mark: "catch", value: money(earned), label: "за поимки", tone: "moss" },
          { mark: "prize", value: money(prizes), label: "призы", tone: "moss" },
          { mark: "fine", value: money(fined), label: "штрафы", tone: "flare" },
        ]}
      />

      <Panel>
        <PanelHead title="Как делится штраф" value={money(activeClub.fine)} />
        <SplitBar className="mt-3.5" toCatcher={split.toCatcher} toPool={split.toPool} />
        <p className="mt-3.5 flex items-center gap-1.5 text-sm text-ink-3">
          <Mark name="hunt" size={13} tone="ink3" />
          пока никто не поймал, пропуск ничего не стоит
        </p>
      </Panel>

      <Panel>
        <PanelHead
          title="Подписка"
          value={plural(joinedClubs.length, "клуб", "клуба", "клубов")}
          action={
            subscriptionExpired ? (
              <LinkAction onClick={() => openSheet({ kind: "topup" })}>Продлить</LinkAction>
            ) : undefined
          }
        />
        <div className="mt-3 flex items-end justify-between gap-3">
          <NumberRoll value={money(monthlyTotal)} className="block text-3xl font-medium text-ink" />
          <span className="flex items-center gap-1.5 pb-1">
            <Mark
              name={subscriptionExpired ? "locked" : "subscription"}
              size={13}
              tone={subscriptionExpired ? "flare" : "ink3"}
            />
            <span className={`text-sm ${subscriptionExpired ? "text-flare" : "text-ink-3"}`}>
              {subscriptionExpired
                ? "истекла"
                : `${SUBSCRIPTION_DUE}, ${plural(subscriptionDaysLeft, "день", "дня", "дней")}`}
            </span>
          </span>
        </div>

        <DataList className="mt-4">
          {joinedClubs.map((club, i) => (
            <DataRow
              key={club.id}
              mark={club.stat ?? "status"}
              label={club.name}
              value={money(priceForPosition(club.basketIndex ?? i + 1))}
            />
          ))}
        </DataList>
      </Panel>

      <Panel>
        <PanelHead title="История" />
        <Segmented
          className="mt-3"
          id="wallet-ledger"
          value={ledger}
          onChange={setLedger}
          options={[
            { value: "all", label: "Всё" },
            { value: "out", label: "Списания" },
            { value: "in", label: "Начисления" },
          ]}
        />

        {rows.length === 0 ? (
          <EmptyState
            className="mt-3"
            icon={<Mark name="deposit" size={20} tone="current" />}
            title="Записей нет"
            note="Здесь появятся штрафы, поимки, пополнения и призы."
          />
        ) : (
          <ul className="mt-1 divide-y divide-edge">
            {rows.map((txn) => {
              const credit = txn.amount > 0;
              return (
                <li key={txn.id} className="flex items-center gap-3 py-3">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${
                      credit ? "border-moss/30 text-moss" : "border-flare/30 text-flare"
                    }`}
                  >
                    <Mark name={TXN_MARK[txn.kind]} size={14} tone="current" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-base text-ink">
                      {TXN_LABEL[txn.kind]}
                      {txn.club && <span className="text-ink-3">, {txn.club}</span>}
                    </div>
                    <div className="num mt-0.5 truncate text-sm text-ink-3">
                      {shortDate(new Date(txn.date))}
                      {txn.note && ` · ${txn.note}`}
                    </div>
                  </div>
                  <span
                    className={`num shrink-0 text-base font-medium ${
                      credit ? "text-moss" : "text-ink"
                    }`}
                  >
                    {money(txn.amount, true)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel>
        <PanelHead title="Назначение платежей" />
        <DataList className="mt-3">
          <DataRow
            mark="subscription"
            label="Подписка"
            value="невозвратна"
            note="доступ к клубу на месяц"
          />
          <DataRow
            mark="deposit"
            label="Депозит"
            value="возвратен"
            note={`тратится только на штрафы, при выходе минус ${Math.round(DEPOSIT_FEE * 100)}%`}
          />
          <DataRow mark="catch" label="Доля за поимку" value="на депозит" note="приход от участника" />
          <DataRow mark="prize" label="Приз сезона" value="на депозит" note="топ-5 по итогам" />
        </DataList>
      </Panel>
    </div>
  );
}
