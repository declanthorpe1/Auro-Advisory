export default function initEnquiry() {
  let form = document.querySelector('.enquiry');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let lines = [...form.querySelectorAll('.field')]
      .map((field) => [
        field.querySelector('label').textContent,
        field.querySelector('input, select, textarea').value.trim(),
      ])
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`);

    let areas = new FormData(form).getAll('area');
    if (areas.length) {
      let label = form.querySelector('legend').textContent.split(' (')[0];
      lines.push(`${label}: ${areas.join(', ')}`);
    }

    let subject = encodeURIComponent(form.querySelector('h2').textContent);
    let body = encodeURIComponent(lines.join('\r\n\r\n'));

    window.location.href = `${form.getAttribute('action')}?subject=${subject}&body=${body}`;
  });
}
