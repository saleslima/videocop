const senderInput = document.getElementById('senderWhatsapp');
const whatsappInput = document.getElementById('whatsapp');
const generateBtn = document.getElementById('generateBtn');
const cameraContainer = document.getElementById('cameraContainer');
const videoElement = document.getElementById('videoElement');
const senderView = document.getElementById('senderView');
const statusText = document.getElementById('statusText');
const placeholder = document.getElementById('placeholder');

let peer = null;
let myPeerId = null;

// Verificar se a página foi aberta como destinatário
const urlParams = new URLSearchParams(window.location.search);
const senderId = urlParams.get('peer');

if (senderId) {
  // Modo destinatário - conectar e enviar stream
  recipientMode(senderId);
} else {
  // Modo remetente - criar peer e aguardar conexão
  initializeSender();
}

// Inicializar modo remetente
function initializeSender() {
  peer = new Peer();
  
  peer.on('open', (id) => {
    myPeerId = id;
    console.log('Peer ID:', id);
  });
  
  peer.on('call', (call) => {
    statusText.textContent = 'Recebendo câmera do destinatário...';
    statusText.classList.remove('hidden');
    
    call.answer(); // Aceitar a chamada sem enviar stream
    
    call.on('stream', (remoteStream) => {
      videoElement.srcObject = remoteStream;
      placeholder.style.display = 'none';
      videoElement.classList.remove('hidden');
      statusText.textContent = 'Câmera do destinatário conectada!';
      
      setTimeout(() => {
        statusText.classList.add('hidden');
      }, 3000);
    });
  });
}

// Modo destinatário
async function recipientMode(senderId) {
  senderView.style.display = 'none';
  statusText.textContent = 'Conectando...';
  statusText.classList.remove('hidden');
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { facingMode: 'user' },
      audio: true 
    });
    
    peer = new Peer();
    
    peer.on('open', () => {
      statusText.textContent = 'Enviando sua câmera...';
      
      const call = peer.call(senderId, stream);
      
      call.on('stream', () => {
        statusText.textContent = 'Câmera conectada com sucesso!';
      });
      
      call.on('error', (err) => {
        console.error('Erro na chamada:', err);
        statusText.textContent = 'Erro ao conectar. Tente novamente.';
      });
    });
    
  } catch (error) {
    console.error('Erro ao acessar câmera:', error);
    statusText.textContent = 'Não foi possível acessar a câmera. Verifique as permissões.';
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
  
  if (!myPeerId) {
    alert('Aguarde a conexão ser estabelecida...');
    return;
  }
  
  // Gerar link com peer ID
  const currentUrl = window.location.origin + window.location.pathname;
  const cameraLink = `${currentUrl}?peer=${myPeerId}`;
  
  // Criar mensagem com o link
  const message = encodeURIComponent(`Acesse este link para ativar sua câmera: ${cameraLink}`);
  
  // Abrir WhatsApp com a mensagem
  const whatsappLink = `https://wa.me/${whatsapp}?text=${message}`;
  window.open(whatsappLink, '_blank');
  
  // Mostrar status
  statusText.textContent = 'Link enviado! Aguardando destinatário...';
  statusText.classList.remove('hidden');
});