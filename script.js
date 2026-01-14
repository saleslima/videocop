const senderInput = document.getElementById('senderWhatsapp');
const whatsappInput = document.getElementById('whatsapp');
const generateBtn = document.getElementById('generateBtn');
const cameraContainer = document.getElementById('cameraContainer');
const videoElement = document.getElementById('videoElement');

// Verificar se a página foi aberta para ativar câmera
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('camera') === 'true') {
  activateCamera();
}

// Função para ativar câmera
async function activateCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { facingMode: 'user' },
      audio: true 
    });
    
    videoElement.srcObject = stream;
    cameraContainer.classList.remove('hidden');
    
    // Esconder campos de entrada quando câmera está ativa
    document.querySelector('.input-group:nth-child(1)').style.display = 'none';
    document.querySelector('.input-group:nth-child(2)').style.display = 'none';
    generateBtn.style.display = 'none';
    
  } catch (error) {
    console.error('Erro ao acessar câmera:', error);
    alert('Não foi possível acessar a câmera. Verifique as permissões.');
  }
}

// Função para aplicar máscara
const applyMask = (e) => {
  let value = e.target.value.replace(/\D/g, '');
  
  if (!value.startsWith('55')) {
    value = '55' + value;
  }
  
  let formatted = '+55';
  const numbers = value.substring(2);
  
  if (numbers.length > 0) {
    formatted += ' (' + numbers.substring(0, 2);
  }
  if (numbers.length >= 3) {
    formatted += ') ' + numbers.substring(2, 7);
  }
  if (numbers.length >= 8) {
    formatted += '-' + numbers.substring(7, 11);
  }
  
  e.target.value = formatted;
};

// Aplicar máscara aos dois campos
senderInput.addEventListener('input', applyMask);
whatsappInput.addEventListener('input', applyMask);

// Garantir +55 no início
const ensurePrefixOnFocus = (e) => {
  if (!e.target.value) {
    e.target.value = '+55 ';
  }
};

senderInput.addEventListener('focus', ensurePrefixOnFocus);
whatsappInput.addEventListener('focus', ensurePrefixOnFocus);

// Gerar link e enviar via WhatsApp
generateBtn.addEventListener('click', async () => {
  const sender = senderInput.value.replace(/\D/g, '');
  const whatsapp = whatsappInput.value.replace(/\D/g, '');
  
  if (sender.length < 12) {
    alert('Por favor, insira um número de WhatsApp remetente válido');
    return;
  }
  
  if (whatsapp.length < 12) {
    alert('Por favor, insira um número de WhatsApp destinatário válido');
    return;
  }
  
  // Gerar link para ativar câmera
  const currentUrl = window.location.origin + window.location.pathname;
  const cameraLink = `${currentUrl}?camera=true`;
  
  // Criar mensagem com o link
  const message = encodeURIComponent(`Acesse este link para ativar sua câmera: ${cameraLink}`);
  
  // Abrir WhatsApp com a mensagem
  const whatsappLink = `https://wa.me/${whatsapp}?text=${message}`;
  window.open(whatsappLink, '_blank');
});