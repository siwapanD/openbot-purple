import {
  NINE_ROUTER_LIMITS,
  type NineRouterSettings as NineRouterSettingsValue,
  type NineRouterTestResult,
  type SaveNineRouterInput,
  type TestNineRouterInput,
} from "@openbot/contracts/ipc";
import { Button, Checkbox, Field, Input, SettingsSection, Text } from "@openbot/ui";
import { createStore, For, onSettled, Show } from "solid-js";
import { useText } from "../../text";

export interface NineRouterSettingsApi {
  get(): Promise<NineRouterSettingsValue>;
  save(input: SaveNineRouterInput): Promise<NineRouterSettingsValue>;
  test(input: TestNineRouterInput): Promise<NineRouterTestResult>;
  addModels(input: { models: readonly string[]; apiKey: string }): Promise<void>;
}

const URL_PLACEHOLDER = "http://127.0.0.1:20128";

export function NineRouterSettings(props: { api: NineRouterSettingsApi }) {
  const { t, errorMessage } = useText();
  const [state, setState] = createStore<{
    url: string;
    password: string;
    apiKey: string;
    hasPassword: boolean;
    busy: "load" | "save" | "test" | "models" | null;
    result: NineRouterTestResult | null;
    selected: string[];
    note: string | null;
    error: string | null;
  }>({
    url: "",
    password: "",
    apiKey: "",
    hasPassword: false,
    busy: "load",
    result: null,
    selected: [],
    note: null,
    error: null,
  });

  const run = async (busy: "load" | "save" | "test" | "models", failed: string, action: () => Promise<void>) => {
    setState((s) => {
      s.busy = busy;
      s.error = null;
      s.note = null;
    });
    try {
      await action();
    } catch (error) {
      setState((s) => {
        s.error = errorMessage(error, failed);
      });
    } finally {
      setState((s) => {
        s.busy = null;
      });
    }
  };

  onSettled(() => {
    void run("load", t("provider.nineRouter.loadFailed"), async () => {
      const saved = await props.api.get();
      setState((s) => {
        s.url = saved.url;
        s.hasPassword = saved.hasPassword;
      });
    });
  });

  const passwordInput = () => (state.password === "" ? {} : { password: state.password });
  const save = () =>
    run("save", t("provider.nineRouter.saveFailed"), async () => {
      const saved = await props.api.save({ url: state.url, ...passwordInput() });
      setState((s) => {
        s.url = saved.url;
        s.hasPassword = saved.hasPassword;
        s.password = "";
        s.note = t("provider.nineRouter.saved");
      });
    });
  const test = () =>
    run("test", t("provider.nineRouter.testFailed"), async () => {
      const result = await props.api.test({ url: state.url, ...passwordInput() });
      setState((s) => {
        s.result = result;
        s.selected = result.models;
      });
    });
  const addModels = () =>
    run("models", t("provider.nineRouter.modelsFailed"), async () => {
      await props.api.addModels({ models: state.selected, apiKey: state.apiKey });
      setState((s) => {
        s.apiKey = "";
        s.note = t("provider.nineRouter.modelsAdded");
      });
    });
  const toggle = (id: string, checked: boolean) =>
    setState((s) => {
      s.selected = checked
        ? [...s.selected.filter((item) => item !== id), id]
        : s.selected.filter((item) => item !== id);
    });
  const resultMessage = (result: NineRouterTestResult) => {
    switch (result.status) {
      case "ok":
        return t("provider.nineRouter.status.ok");
      case "invalidUrl":
        return t("provider.nineRouter.status.invalidUrl");
      case "unreachable":
        return t("provider.nineRouter.status.unreachable");
      case "signInFailed":
        return t("provider.nineRouter.status.signInFailed");
    }
  };
  const busy = () => state.busy !== null;

  return (
    <SettingsSection title={t("provider.nineRouter.title")} description={t("provider.nineRouter.description")}>
      <form
        class="acp-registry-form"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Field label={t("provider.nineRouter.url")}>
          <Input
            value={state.url}
            placeholder={URL_PLACEHOLDER}
            maxlength={NINE_ROUTER_LIMITS.url}
            spellcheck={false}
            autocomplete="off"
            disabled={busy()}
            onValueChange={(url) =>
              setState((s) => {
                s.url = url;
              })
            }
          />
        </Field>
        <Field label={t("provider.nineRouter.password")}>
          <Input
            type="password"
            value={state.password}
            placeholder={state.hasPassword ? t("provider.nineRouter.passwordSaved") : ""}
            maxlength={NINE_ROUTER_LIMITS.password}
            spellcheck={false}
            autocomplete="off"
            disabled={busy()}
            onValueChange={(password) =>
              setState((s) => {
                s.password = password;
              })
            }
          />
        </Field>
        <Button type="button" variant="ghost" disabled={busy() || state.url.trim() === ""} onClick={() => void test()}>
          {t("provider.nineRouter.test")}
        </Button>
        <Button type="submit" disabled={busy()}>
          {t("provider.nineRouter.save")}
        </Button>
      </form>
      <Show when={state.error}>{(message) => <Text role="alert">{message()}</Text>}</Show>
      <Show when={state.note}>{(message) => <Text role="status">{message()}</Text>}</Show>
      <Show when={state.result}>
        {(result) => (
          <>
            <Text role="status">{resultMessage(result())}</Text>
            <Show when={result().models.length > 0}>
              <Text>{t("provider.nineRouter.models")}</Text>
              <ul>
                <For each={result().models}>
                  {(model) => (
                    <li>
                      <label class="marketplace-skill-picker-row" for={`nine-router-${model}`}>
                        <Checkbox
                          id={`nine-router-${model}`}
                          checked={state.selected.includes(model)}
                          disabled={busy()}
                          onChange={(event) => toggle(model, event.currentTarget.checked)}
                        />
                        <span class="marketplace-skill-picker-name">{model}</span>
                      </label>
                    </li>
                  )}
                </For>
              </ul>
              <Field label={t("provider.nineRouter.apiKey")}>
                <Input
                  type="password"
                  value={state.apiKey}
                  spellcheck={false}
                  autocomplete="off"
                  disabled={busy()}
                  onValueChange={(apiKey) =>
                    setState((s) => {
                      s.apiKey = apiKey;
                    })
                  }
                />
              </Field>
              <Button type="button" disabled={busy() || state.selected.length === 0} onClick={() => void addModels()}>
                {t("provider.nineRouter.addModels")}
              </Button>
            </Show>
          </>
        )}
      </Show>
    </SettingsSection>
  );
}
