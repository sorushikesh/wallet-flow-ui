"use client";

import { useCallback, useEffect, useState } from "react";

import { Address } from "@/components/address";
import { ErrorBox } from "@/components/error-box";
import { PageHeader } from "@/components/page-header";
import { deleteContact, listContacts, saveContact, type Contact } from "@/lib/api";

const EMPTY: Contact = { name: "", address: "", currency: "ETH" };
const inputClass =
  "input mt-1 w-full";

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  const [form, setForm] = useState<Contact>(EMPTY);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(() => {
    listContacts().then(setContacts).catch(setError);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
      load();
    } catch (err) {
      setError(err);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Contacts">Saved addresses you send to. Addresses are checked for format only.</PageHeader>

      {error ? <ErrorBox error={error} /> : null}

      {contacts && (
        <div className="overflow-hidden card">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Coin</th>
                <th className="px-4 py-3">Address</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contacts.map((c) => (
                <tr key={c.name}>
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">{c.currency}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <Address value={c.address} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => act(() => deleteContact(c.name))} data-testid="contact-remove" className="text-xs text-red-700 hover:underline">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">Add a contact</h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_6rem_2fr_auto] sm:items-end">
          <label className="block text-sm">
            <span className="text-slate-600">Name</span>
            <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="contact-name" />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Coin</span>
            <select
              className={inputClass}
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              data-testid="contact-currency"
            >
              <option>ETH</option>
              <option>BTC</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Address</span>
            <input
              className={`${inputClass} font-mono`}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              data-testid="contact-address"
            />
          </label>
          <button
            onClick={() => act(() => saveContact(form).then(() => setForm(EMPTY)))}
            data-testid="contact-save"
            className="btn btn-primary"
          >
            Save
          </button>
        </div>
      </section>
    </div>
  );
}
