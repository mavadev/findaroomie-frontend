document.addEventListener("DOMContentLoaded", () => {

    const btnOpenReport = document.getElementById("btnOpenReport");
    const btnCloseReport = document.getElementById("btnCloseReport");
    const reportOverlay = document.getElementById("reportOverlay");
    const reportForm = document.getElementById("reportForm");
    const reportDate = document.getElementById("reportDate");

    btnOpenReport.addEventListener("click", () => {
        reportDate.textContent = getCurrentDateTime();
        reportOverlay.classList.remove("d-none");
    });

    btnCloseReport.addEventListener("click", () => {
        closeReportModal();
    });

    reportOverlay.addEventListener("click", (e) => {
        if(e.target === reportOverlay){
            closeReportModal();
        }
    });

    reportForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const description = document.getElementById("reportDescription").value.trim();
        const file = document.getElementById("reportFile").files[0];

        if(!description || !file){
            alert("Debes completar la descripción y adjuntar una prueba.");
            return;
        }

        const reportData = {
            reportedUserId: "USER_REPORTED_ID",
            description,
            evidence: file.name,
            reportDate: reportDate.textContent,
            status: "Pendiente"
        };

        console.log("Reporte enviado al administrador:", reportData);

        alert("Reporte enviado correctamente al administrador.");

        closeReportModal();
        reportForm.reset();
    });

});

function closeReportModal(){
    document.getElementById("reportOverlay").classList.add("d-none");
}

function getCurrentDateTime(){
    const now = new Date();

    return now.toLocaleString("es-PE", {
        day:"2-digit",
        month:"long",
        year:"numeric",
        hour:"2-digit",
        minute:"2-digit"
    });
}