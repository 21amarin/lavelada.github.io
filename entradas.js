
  const CLAVE_WEB3FORMS = "0781c218-7f1a-4555-8b80-78e096bc6667";

  const EMAILJS_PUBLIC_KEY = "TU_CLAVE_PUBLICA_EMAILJS";
  const EMAILJS_SERVICE_ID = "TU_ID_DE_SERVICIO";
  const EMAILJS_TEMPLATE_ID = "TU_ID_DE_PLANTILLA";
  const zonas = document.querySelectorAll('input[name="zona"]');
  const cantidad = document.getElementById('cantidad');
  const total = document.getElementById('total');
  const detalle = document.getElementById('detalle');

  const formatoEUR = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  });
  function eur(n) { return formatoEUR.format(n); }

  function zonaActual() {
    return [...zonas].find(z => z.checked);
  }

  function compraActual() {
    const zona = zonaActual();
    const entradas = Math.min(4, Math.max(1, parseInt(cantidad.value, 10) || 1));
    const precioCentimos = zona ? Math.round(parseFloat(zona.value) * 100) : 0;
    return {
      zona,
      entradas,
      precioCentimos,
      totalCentimos: precioCentimos * entradas
    };
  }

  function actualizar() {
    const compra = compraActual();
    cantidad.value = compra.entradas;
    if (!compra.zona) {
      total.textContent = eur(0);
      detalle.textContent = '';
      return;
    }
    const suma = compra.totalCentimos / 100;
    const precio = compra.precioCentimos / 100;
    total.textContent = eur(suma);
    detalle.textContent = `${compra.entradas} entrada${compra.entradas > 1 ? 's' : ''} × ${eur(precio)} = ${eur(suma)}`;
  }

  zonas.forEach(z => z.addEventListener('change', () => {
    document.querySelectorAll('.tarjeta').forEach(t => t.classList.remove('selected'));
    z.closest('.tarjeta')?.classList.add('selected');
    actualizar();
  }));
  cantidad.addEventListener('input', actualizar);
  cantidad.addEventListener('change', actualizar);
  if (!zonaActual() && zonas.length) zonas[0].checked = true;
  zonaActual()?.closest('.tarjeta')?.classList.add('selected');
  actualizar();

  function marcar(id, cond) {
    const input = document.getElementById(id);
    const msg = document.getElementById('err-' + id);
    input.classList.toggle('error', !cond);
    msg.classList.toggle('visible', !cond);
    return cond;
  }

  document.getElementById('formulario').addEventListener('submit', function (e) {
    e.preventDefault();
    const okNombre = marcar('nombre', document.getElementById('nombre').value.trim().length >= 3);
    const okEmail = marcar('email', /^\S+@\S+\.\S+$/.test(document.getElementById('email').value.trim()));
    const okTel = marcar('telefono', /^\d{9,15}$/.test(document.getElementById('telefono').value.replace(/[\s\-.]/g, '')));

    const nac = document.getElementById('nacimiento').value;
    let okNac = false;
    if (nac) {
      const fecha = new Date(nac);
      const hoy = new Date();
      const mayor = hoy - fecha >= 18 * 365.25 * 24 * 3600 * 1000;
      okNac = !isNaN(fecha) && fecha < hoy && mayor;
    }
    marcar('nacimiento', okNac);

    const cond = document.getElementById('condiciones').checked;
    document.getElementById('err-condiciones').classList.toggle('visible', !cond);

    if (!(okNombre && okEmail && okTel && okNac && cond)) return;

    const compra = compraActual();
    if (!compra.zona) return;
    cantidad.value = compra.entradas;
    const n = compra.entradas;
    const suma = compra.totalCentimos / 100;
    const datos = {
      access_key: CLAVE_WEB3FORMS,
      nombre: document.getElementById('nombre').value.trim(),
      email: document.getElementById('email').value.trim(),
      telefono: document.getElementById('telefono').value.trim(),
      zona: compra.zona.dataset.nombre,
      entradas: n,
      total: eur(suma)
    };
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    }).then(resp => {
      if (!resp.ok) throw new Error('Fallo en el envio');
      document.getElementById('resumen').innerHTML =
        `Nombre: <strong>${datos.nombre}</strong><br>` +
        `Zona: <strong>${datos.zona}</strong><br>` +
        `Entradas: <strong>${n}</strong><br>` +
        `Total: <strong>${eur(suma)}</strong>`;
      this.style.display = 'none';
      document.getElementById('confirmacion').style.display = 'block';
      document.getElementById('confirmacion').scrollIntoView();
      // Correo de confirmacion al comprador (no bloquea si falla)
      fetch('https://api.emailjs.com/api/v1/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          public_key: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: datos.email,
            nombre: datos.nombre,
            zona: datos.zona,
            entradas: n,
            total: eur(suma)
          }
        })
      }).catch(() => {});
    }).catch(() => {
      document.getElementById('err-envio').classList.add('visible');
    });
  });