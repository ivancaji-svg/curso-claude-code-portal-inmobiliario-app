import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PropertyContact } from "@/components/property/property-contact";

const property = {
  id: "5eed0000-0000-4000-8000-000000000012",
  title: "Casa en Cayma",
};
const fetchMock = vi.fn<typeof fetch>();

function renderForm() {
  render(<PropertyContact property={property} />);
}

function getField(label: string) {
  return screen.getByLabelText<HTMLInputElement>(label);
}

function fillField(label: string, value: string) {
  fireEvent.change(getField(label), { target: { value } });
}

function submitForm() {
  fireEvent.click(screen.getByRole("button", { name: "Enviar consulta" }));
}

function fillValidContact() {
  fillField("Nombre", " Ana Pérez ");
  fillField("Email", "ana@example.com");
  fillField("Teléfono (opcional)", "+51 987 654 321");
}

beforeEach(() => {
  vi.stubEnv("WEB3FORMS_ACCESS_KEY", "clave-de-prueba");
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("PropertyContact", () => {
  it("envía la consulta con el ID y el título de la propiedad", async () => {
    let respond: (response: Response) => void = () => {};
    fetchMock.mockReturnValue(
      new Promise((resolve) => {
        respond = resolve;
      }),
    );
    renderForm();
    fillValidContact();
    submitForm();

    const sendingButton = await screen.findByRole<HTMLButtonElement>("button", {
      name: "Enviando…",
    });
    expect(sendingButton.disabled).toBe(true);
    const [url, request] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.web3forms.com/submit");
    expect(JSON.parse(String(request?.body))).toEqual({
      access_key: "clave-de-prueba",
      subject: "Consulta por Casa en Cayma",
      from_name: "Portal Inmobiliario",
      name: "Ana Pérez",
      email: "ana@example.com",
      phone: "+51 987 654 321",
      message:
        "Hola, me interesa “Casa en Cayma”. Quisiera recibir más información.",
      propertyId: property.id,
      propertyTitle: "Casa en Cayma",
    });

    respond(Response.json({ success: true }));

    const confirmation = await screen.findByRole("status");
    expect(confirmation.textContent).toContain("Recibimos tu consulta");
    expect(document.activeElement).toBe(confirmation);

    fireEvent.click(
      screen.getByRole("button", { name: "Enviar otra consulta" }),
    );
    expect(getField("Email").value).toBe("ana@example.com");
    expect(getField("Mensaje").value).toBe("");
  });

  it("explica los errores junto a cada campo y no envía", async () => {
    renderForm();
    fillField("Email", "ana@");
    fillField("Teléfono (opcional)", "abc");
    fillField("Mensaje", "  ");
    submitForm();

    expect(await screen.findByText("Escribe tu nombre.")).toBeDefined();
    const emailError = screen.getByText(/Escribe un email válido/);
    expect(getField("Email").getAttribute("aria-invalid")).toBe("true");
    expect(getField("Email").getAttribute("aria-describedby")).toBe(
      emailError.id,
    );
    expect(screen.getByText(/Escribe un teléfono válido/)).toBeDefined();
    expect(screen.getByText("Escribe tu mensaje.")).toBeDefined();
    expect(document.activeElement).toBe(getField("Nombre"));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["Web3Forms rechaza el envío", async () =>
      Response.json({ success: false }, { status: 400 })],
    ["no hay conexión", async () => {
      throw new TypeError("Failed to fetch");
    }],
  ])("conserva los datos y permite reintentar si %s", async (_case, fail) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockImplementation(fail);
    renderForm();
    fillValidContact();
    submitForm();

    expect((await screen.findByRole("alert")).textContent).toContain(
      "No pudimos enviar tu consulta",
    );
    expect(getField("Email").value).toBe("ana@example.com");

    fetchMock.mockImplementation(async () =>
      Response.json({ success: true }),
    );
    submitForm();
    expect(await screen.findByText("Recibimos tu consulta")).toBeDefined();
  });

  it("avisa cuando falta la clave", () => {
    vi.stubEnv("WEB3FORMS_ACCESS_KEY", "");
    renderForm();

    expect(
      screen.getByText(
        "El formulario de contacto no está disponible por el momento.",
      ),
    ).toBeDefined();
    expect(screen.queryByRole("form")).toBeNull();
  });
});
