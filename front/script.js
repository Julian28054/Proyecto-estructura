// Código para GUARDAR (sin cambios)
const form = document.getElementById('pacientes');
form.addEventListener('submit', (event) => {
    event.preventDefault();
    let id_del_paciente = document.getElementById('id_del_paciente').value;
    let Nombre = document.getElementById('Nombre').value;
    let Muestra_a_analizar = document.getElementById('Muestra_a_analizar').value;
    let guardar = { id_del_paciente, Nombre, Muestra_a_analizar };
    let guardarJson = JSON.stringify(guardar);
    console.log('Enviando JSON:', guardarJson);

    fetch('http://localhost:3000/data', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: guardarJson
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error en la respuesta del servidor');
        }
        return response.text();
    })
    .then(data => {
        console.log('Respuesta del servidor (guardar):', data);
        // Opcional: Limpiar formulario después de guardar
        form.reset();
        document.getElementById('resultados').innerHTML = '<p style="color: green;">Paciente guardado exitosamente.</p>';
    })
    .catch(error => {
        console.error('Error en fetch (guardar):', error);
        document.getElementById('resultados').innerHTML = `<p style="color: red;">Error al guardar: ${error.message}</p>`;
    });
});

// Código para BUSCAR (con logs extras para depurar)
const buscarBtn = document.getElementById('buscarBtn');
const resultadosDiv = document.getElementById('resultados');
const idBuscarInput = document.getElementById('idBuscar');  // Referencia al input

console.log('Input de búsqueda encontrado:', idBuscarInput);  // Log inicial: ¿existe el input?

if (buscarBtn && resultadosDiv && idBuscarInput) {
    buscarBtn.addEventListener('click', (event) => {
        event.preventDefault();
        const idBuscado = idBuscarInput.value.trim();  // Lee el valor del input

        console.log('Valor del input ID (crudo):', idBuscarInput.value);  // Log: ¿qué se escribió?
        console.log('ID buscado (trimmed):', idBuscado);  // Log: ¿está vacío?
        console.log('Input editable?', idBuscarInput.readOnly);  // Log: ¿está bloqueado?

        if (!idBuscado) {
            console.log('ID vacío - no se hace fetch');
            resultadosDiv.innerHTML = '<p style="color: red;">Por favor, ingresa un ID en el campo de búsqueda.</p>';
            return;  // ¡No hace fetch si está vacío!
        }

        const urlFetch = `http://localhost:3000/buscar/${idBuscado}`;
        console.log('URL del fetch:', urlFetch);  // Log: ¿qué URL se va a usar?

        // Limpiar resultados previos
        resultadosDiv.innerHTML = '<p>Buscando...</p>';

        fetch(urlFetch)
        .then(response => {
            console.log('Respuesta recibida - Status:', response.status);  // Log: ¿200 o 404?
            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Datos de búsqueda:', data);
            if (data.error) {
                resultadosDiv.innerHTML = `<p style="color: red;">${data.error}</p>`;
            } else {
                resultadosDiv.innerHTML = `
                    <h3>Paciente encontrado:</h3>
                    <p><strong>ID:</strong> ${data.id}</p>
                    <p><strong>Nombre:</strong> ${data.nombre}</p>
                    <p><strong>Muestra:</strong> ${data.muestra}</p>
                    <p><strong>Fecha:</strong> ${data.fecha}</p>
                `;
            }
        })
        .catch(error => {
            console.error('Error en fetch (búsqueda):', error);
            resultadosDiv.innerHTML = `<p style="color: red;">Error al buscar: ${error.message}</p>`;
        });
    });
} else {
    console.error('Elementos no encontrados:', { buscarBtn, resultadosDiv, idBuscarInput });
}