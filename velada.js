    var fecha = new Date("2027-05-20T16:00:00");

    function actualizar() {
      var ahora = new Date();
      var falta = fecha - ahora;

      if (falta <= 0) {
        document.getElementById("contador").innerHTML = "¡Ya es hora!";
        return;
      }

      var dias = Math.floor(falta / 1000 / 60 / 60 / 24);
      var horas = Math.floor(falta / 1000 / 60 / 60) % 24;
      var minutos = Math.floor(falta / 1000 / 60) % 60;
      var segundos = Math.floor(falta / 1000) % 60;

      document.getElementById("contador").innerHTML =
        dias + " días " + horas + " h " + minutos + " min " + segundos + " s";
    }

    actualizar();
    setInterval(actualizar, 1000);