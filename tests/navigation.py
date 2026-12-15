"""Browser regression checks for an exported Expo web build. Requires Python Playwright."""
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright


def exercise(browser, size, reduced):
    page = browser.new_page(viewport=size, reduced_motion=reduced)
    page.set_default_timeout(6500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("https://wing.test/**", serve)
    page.goto('https://wing.test/')
    label = page.get_by_label

    def tap(text):
        page.get_by_text(text, exact=True).last.click()

    tap("Pets")
    tap("Ver fotos de pets")
    tap("Ver outra foto")
    tap("Responder a Priya")
    tap("Escrever do meu jeito")
    label("Trocar foto").click()
    page.get_by_text("Responder a Priya", exact=True).wait_for()
    tap("Ver outra foto")
    tap("Responder a Matteo")
    page.get_by_text("Tem cara de Biscoito", exact=False).click()
    tap("Continuar")
    label("Voltar à resposta").click()
    tap("Continuar")
    label("Data de nascimento").fill("11111995")
    page.get_by_role("checkbox").click()
    tap("Abrir conversa")
    field = page.get_by_placeholder("Mensagem para Matteo")
    assert field.input_value().startswith("Tem cara de Biscoito")
    assert page.evaluate("JSON.parse(localStorage.getItem('globi-mvp-v1')).chats") == {}
    field.fill("Oi!")
    label("Enviar mensagem").click()
    page.get_by_text("Oi!", exact=True).wait_for()
    tap("Explorar")
    label("Curtir Luísa").click()
    tap("Curtidas")
    label("Conversar com Luísa").click()
    page.get_by_placeholder("Mensagem para Luísa").wait_for()
    tap("Online")
    label("Filtrar por país").click()
    tap("Itália")
    tap("Ver todos os países")
    tap("Perfil")
    tap("Editar perfil")
    label("Nome", exact=True).fill("Nina")
    tap("Salvar perfil")
    page.get_by_text("Nina", exact=True).wait_for()
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    build = Path(sys.argv[1] if len(sys.argv) > 1 else "dist").resolve()
    assert (build / "index.html").exists()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        def serve(route):
            path = route.request.url.split("?",1)[0].removeprefix("https://wing.test/")
            asset = (build / (path or "index.html")).resolve()
            if asset.is_relative_to(build) and asset.is_file():
                route.fulfill(path=asset)
            else:
                route.abort()
        for mode, width, height in [("no-preference",390,844), ("reduce",320,640)]:
            exercise(browser, dict(width=width, height=height), mode)
            print(mode, "OK")
        browser.close()
