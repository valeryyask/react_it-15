// src/services/AccountService.js — СЕРВИС-ЗАГЛУШКА аккаунтов.
// Хранит список пользователей в памяти, умеет проверять вход и регистрировать новых.

import Account from "../models/Account";

export default class AccountService {
  #accounts;

  constructor(initial = []) {
    this.#accounts = initial;
  }

  authenticate(login, password) {
    return this.#accounts.find(
      (account) =>
        account.login === login.trim() && account.password === password,
    );
  }

  register({ login, password, name }) {
    const cleanLogin = String(login ?? "").trim();
    const cleanName = String(name ?? "").trim();

    if (!cleanLogin || !password || !cleanName) {
      return { ok: false, error: "Заполните все поля" };
    }

    const exists = this.#accounts.some(
      (account) => account.login === cleanLogin,
    );
    if (exists) {
      return { ok: false, error: "Такой логин уже занят" };
    }

    const account = new Account(cleanLogin, password, cleanName, "Пользователь");
    this.#accounts = [...this.#accounts, account];
    return { ok: true, account };
  }
}

export const accountService = new AccountService([
  new Account("admin", "admin123", "Администратор", "Администратор"),
  new Account("user", "user123", "Пользователь", "Пользователь"),
  new Account("test@mail.ru", "123456", "Тест Пользователь", "Пользователь"),
]);
