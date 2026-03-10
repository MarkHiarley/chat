'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  validateNomeCompleto,
  validatePhone,
  validateCorporateEmail,
  validateEmpresa,
  validateSegmento,
  validateFaturamento,
  validateColaboradores,
  type ValidationResult
} from '../lib/validation';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

interface UserData {
  nomeCompleto: string;
  nome: string;
  sobrenome: string;
  telefone: string;
  email: string;
  empresa: string;
  segmento: string;
  faturamento: string;
  colaboradores: string;
}

export function ChatBot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot' as const,
      content: 'Olá! 👋\n\nQuero entender um pouco do seu contexto para te ajudar a desenhar a melhor estratégia para sua empresa, pensando em crescimento e otimização de custos.\n\nAssumimos toda a complexidade técnica e operacional para você focar no que importa: resultados.\n\nPara começar, qual seu nome completo?'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [leadBlocked, setLeadBlocked] = useState(false);
  const [userData, setUserData] = useState<UserData>({
    nomeCompleto: '',
    nome: '',
    sobrenome: '',
    telefone: '',
    email: '',
    empresa: '',
    segmento: '',
    faturamento: '',
    colaboradores: ''
  });
  const [showCalendly, setShowCalendly] = useState(false);

  // Tema claro/escuro
  const [theme, setTheme] = useState<'dark' | 'light'>('light');

  useEffect(() => {
    // Inicia com tema claro
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (next === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      return next;
    });
  };

  // Estado para seletor de DDI do telefone
  const [phoneDDI, setPhoneDDI] = useState('+55');
  const [showDDIDropdown, setShowDDIDropdown] = useState(false);

  // Estado para dropdown de segmento
  const [showSegmentoDropdown, setShowSegmentoDropdown] = useState(false);

  // Estado para dropdown de faturamento
  const [showFaturamentoDropdown, setShowFaturamentoDropdown] = useState(false);

  // Estado para dropdown de colaboradores
  const [showColaboradoresDropdown, setShowColaboradoresDropdown] = useState(false);

  const DDI_OPTIONS = [
    { code: '+55', flag: '🇧🇷', label: 'BR' },
    { code: '+1',  flag: '🇺🇸', label: 'US' },
    { code: '+351', flag: '🇵🇹', label: 'PT' },
    { code: '+54', flag: '🇦🇷', label: 'AR' },
    { code: '+56', flag: '🇨🇱', label: 'CL' },
    { code: '+52', flag: '🇲🇽', label: 'MX' },
    { code: '+44', flag: '🇬🇧', label: 'UK' },
    { code: '+49', flag: '🇩🇪', label: 'DE' },
  ];

  const DDI_PLACEHOLDER: Record<string, string> = {
    '+55':  '(11) 99999-9999',
    '+1':   '(555) 123-4567',
    '+351': '912 345 678',
    '+54':  '11 1234-5678',
    '+56':  '9 1234 5678',
    '+52':  '55 1234 5678',
    '+44':  '07911 123456',
    '+49':  '0151 12345678',
  };

  const SEGMENTOS = [
    'Agência',
    'Agronegócio',
    'Alimentação e bebidas',
    'Automotivo',
    'Beleza e estética',
    'Construção e engenharia',
    'Consultoria',
    'CRM',
    'E-commerce',
    'Educação',
    'Energia',
    'Eventos',
    'Financeiro e investimentos',
    'Franquias',
    'Imobiliário',
    'Indústria e manufatura',
    'Jurídico',
    'Logística e transporte',
    'Marketing e publicidade',
    'Recursos humanos',
    'Saúde e medicina',
    'Seguros',
    'Tecnologia e software',
    'Telecomunicações',
    'Turismo e hotelaria',
    'Varejo',
    'Outros',
  ];

  const FATURAMENTOS = [
    { label: 'Até R$ 500 mil/ano',          value: 'Até R$ 500 mil/ano',          blocked: true  },
    { label: 'De R$ 500 mil a R$ 1 mi/ano', value: 'De R$ 500 mil a R$ 1 mi/ano', blocked: false },
    { label: 'De R$ 1 mi a R$ 5 mi/ano',    value: 'De R$ 1 mi a R$ 5 mi/ano',    blocked: false },
    { label: 'De R$ 5 mi a R$ 20 mi/ano',   value: 'De R$ 5 mi a R$ 20 mi/ano',   blocked: false },
    { label: 'De R$ 20 mi a R$ 100 mi/ano', value: 'De R$ 20 mi a R$ 100 mi/ano', blocked: false },
    { label: 'Acima de R$ 100 mi/ano',       value: 'Acima de R$ 100 mi/ano',       blocked: false },
  ];

  const COLABORADORES = [
    { label: '1 a 5 colaboradores',    value: '1 a 5 colaboradores',    blocked: false },
    { label: '6 a 20 colaboradores',   value: '6 a 20 colaboradores',   blocked: false },
    { label: '21 a 50 colaboradores',  value: '21 a 50 colaboradores',  blocked: false },
    { label: '51 a 100 colaboradores', value: '51 a 100 colaboradores', blocked: false },
    { label: '101 a 500 colaboradores',value: '101 a 500 colaboradores',blocked: false },
    { label: 'Mais de 500 colaboradores', value: 'Mais de 500 colaboradores', blocked: false },
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ddiRef = useRef<HTMLDivElement>(null);
  const segmentoRef = useRef<HTMLDivElement>(null);
  const faturamentoRef = useRef<HTMLDivElement>(null);
  const colaboradoresRef = useRef<HTMLDivElement>(null);

  const conversationSteps = [
    'nomeCompleto',
    'telefone',
    'email',
    'empresa',
    'segmento',
    'faturamento',
    'colaboradores',
    'final'
  ];

  // Função de validação por campo
  const validateField = (field: string, value: string): ValidationResult => {
    switch (field) {
      case 'nomeCompleto':
        return validateNomeCompleto(value);
      case 'telefone':
        return validatePhone(value);
      case 'email':
        return validateCorporateEmail(value);
      case 'empresa':
        return validateEmpresa(value);
      case 'segmento':
        return validateSegmento(value);
      case 'faturamento':
        return validateFaturamento(value);
      case 'colaboradores':
        return validateColaboradores(value);
      default:
        return { isValid: true };
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Fechar dropdowns ao clicar fora
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ddiRef.current && !ddiRef.current.contains(e.target as Node)) setShowDDIDropdown(false);
      if (segmentoRef.current && !segmentoRef.current.contains(e.target as Node)) setShowSegmentoDropdown(false);
      if (faturamentoRef.current && !faturamentoRef.current.contains(e.target as Node)) setShowFaturamentoDropdown(false);
      if (colaboradoresRef.current && !colaboradoresRef.current.contains(e.target as Node)) setShowColaboradoresDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Carregar script do Calendly
  useEffect(() => {
    if (showCalendly && !document.querySelector('script[src*="calendly"]')) {
      const script = document.createElement('script');
      script.src = 'https://assets.calendly.com/assets/external/widget.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, [showCalendly]);

  const separarNome = (nomeCompleto: string) => {
    const partes = nomeCompleto.trim().split(' ');
    const nome = partes[0];
    const sobrenome = partes.slice(1).join(' ') || '';
    return { nome, sobrenome };
  };

  // Renderiza markdown simples: **negrito**
  const renderMarkdown = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  // Função para normalizar telefone manualmente (fallback)
  const normalizarTelefone = (phone: string): string => {
    // Remove tudo que não é número
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.length < 10 || cleanPhone.length > 11) {
      return phone;
    }

    // Formata: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
    if (cleanPhone.length === 11) {
      return `(${cleanPhone.substring(0, 2)}) ${cleanPhone.substring(2, 7)}-${cleanPhone.substring(7)}`;
    } else {
      return `(${cleanPhone.substring(0, 2)}) ${cleanPhone.substring(2, 6)}-${cleanPhone.substring(6)}`;
    }
  };

  // Aplica máscara visual enquanto o usuário digita no input de telefone (por DDI)
  const aplicarMascaraTelefone = (value: string): string => {
    const digits = value.replace(/\D/g, '');

    switch (phoneDDI) {
      case '+55': { // Brasil: (11) 9999-9999 ou (11) 99999-9999
        const d = digits.substring(0, 11);
        if (d.length === 0) return '';
        if (d.length <= 2)  return `(${d}`;
        if (d.length <= 6)  return `(${d.substring(0, 2)}) ${d.substring(2)}`;
        if (d.length <= 10) return `(${d.substring(0, 2)}) ${d.substring(2, 6)}-${d.substring(6)}`;
        return `(${d.substring(0, 2)}) ${d.substring(2, 7)}-${d.substring(7)}`;
      }
      case '+1': { // EUA/Canadá: (555) 123-4567
        const d = digits.substring(0, 10);
        if (d.length === 0) return '';
        if (d.length <= 3)  return `(${d}`;
        if (d.length <= 6)  return `(${d.substring(0, 3)}) ${d.substring(3)}`;
        return `(${d.substring(0, 3)}) ${d.substring(3, 6)}-${d.substring(6)}`;
      }
      case '+351': { // Portugal: 912 345 678
        const d = digits.substring(0, 9);
        if (d.length === 0) return '';
        if (d.length <= 3)  return d;
        if (d.length <= 6)  return `${d.substring(0, 3)} ${d.substring(3)}`;
        return `${d.substring(0, 3)} ${d.substring(3, 6)} ${d.substring(6)}`;
      }
      case '+54': { // Argentina: 11 1234-5678
        const d = digits.substring(0, 10);
        if (d.length === 0) return '';
        if (d.length <= 2)  return d;
        if (d.length <= 6)  return `${d.substring(0, 2)} ${d.substring(2)}`;
        return `${d.substring(0, 2)} ${d.substring(2, 6)}-${d.substring(6)}`;
      }
      case '+56': { // Chile: 9 1234 5678
        const d = digits.substring(0, 9);
        if (d.length === 0) return '';
        if (d.length <= 1)  return d;
        if (d.length <= 5)  return `${d.substring(0, 1)} ${d.substring(1)}`;
        return `${d.substring(0, 1)} ${d.substring(1, 5)} ${d.substring(5)}`;
      }
      case '+52': { // México: 55 1234 5678
        const d = digits.substring(0, 10);
        if (d.length === 0) return '';
        if (d.length <= 2)  return d;
        if (d.length <= 6)  return `${d.substring(0, 2)} ${d.substring(2)}`;
        return `${d.substring(0, 2)} ${d.substring(2, 6)} ${d.substring(6)}`;
      }
      case '+44': { // Reino Unido: 07911 123456
        const d = digits.substring(0, 11);
        if (d.length === 0) return '';
        if (d.length <= 5)  return d;
        return `${d.substring(0, 5)} ${d.substring(5)}`;
      }
      case '+49': { // Alemanha: 0151 12345678
        const d = digits.substring(0, 12);
        if (d.length === 0) return '';
        if (d.length <= 4)  return d;
        return `${d.substring(0, 4)} ${d.substring(4)}`;
      }
      default: { // Genérico: agrupa em blocos de 3-4 dígitos
        const d = digits.substring(0, 12);
        if (d.length === 0) return '';
        if (d.length <= 4)  return d;
        if (d.length <= 8)  return `${d.substring(0, 4)} ${d.substring(4)}`;
        return `${d.substring(0, 4)} ${d.substring(4, 8)} ${d.substring(8)}`;
      }
    }
  };

  // Função para normalizar email
  const normalizarEmail = (email: string): string => {
    return email.toLowerCase().trim();
  };

  // Função para normalizar nome de empresa
  const normalizarEmpresa = (empresa: string): string => {
    return empresa
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Função para normalizar segmento
  const normalizarSegmento = (segmento: string): string => {
    return segmento.charAt(0).toUpperCase() + segmento.slice(1).toLowerCase();
  };

  // Função para normalizar faturamento
  const normalizarFaturamento = (faturamento: string): string => {
    const input = faturamento.toLowerCase().replace(/\s+/g, ' ').trim();
    
    // Extrai números
    const numero = parseFloat(input.replace(/[^\d,.]/g, '').replace(',', '.'));
    
    if (isNaN(numero)) return faturamento;
    
    // Detecta escala (k, mil, milhão, m, etc)
    let valor = numero;
    
    if (input.includes('milhão') || input.includes('milhões') || input.includes('m') && !input.includes('mil')) {
      valor = numero * 1000000;
    } else if (input.includes('mil') || input.includes('k')) {
      valor = numero * 1000;
    }
    
    // Formata para R$
    return `R$ ${valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  // Função para normalizar colaboradores
  const normalizarColaboradores = (colaboradores: string): string => {
    const cleanInput = colaboradores.replace(/\D/g, '');
    const numero = parseInt(cleanInput);
    
    if (isNaN(numero) || numero < 1) return colaboradores;
    
    return numero.toString();
  };

  // Nova função: Interpreta e valida a resposta do usuário SEM IA
  const interpretUserResponse = async (step: string, userInput: string, data: UserData): Promise<{ 
    isValid: boolean; 
    normalizedValue: string; 
    feedback?: string;
    shouldBlock?: boolean;
  }> => {
    
    switch(step) {
      case 'telefone': {
        const cleanPhone = userInput.replace(/\D/g, '');
        
        if (cleanPhone.length < 10 || cleanPhone.length > 11) {
          return {
            isValid: false,
            normalizedValue: userInput,
            feedback: 'Por favor, insira um telefone válido com DDD. Exemplo: (11) 99999-9999 ou 11999999999'
          };
        }
        
        return { 
          isValid: true, 
          normalizedValue: normalizarTelefone(userInput)
        };
      }

      case 'email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailRegex.test(userInput)) {
          return {
            isValid: false,
            normalizedValue: userInput,
            feedback: 'Por favor, insira um e-mail válido. Exemplo: seu@email.com'
          };
        }
        
        // Lista de emails pessoais
        const emailsPessoais = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.com.br', 'live.com', 'icloud.com', 'me.com'];
        const domain = userInput.split('@')[1]?.toLowerCase();
        
        if (emailsPessoais.includes(domain)) {
          return {
            isValid: false,
            normalizedValue: userInput,
            feedback: 'Por favor, use seu e-mail corporativo da empresa. E-mails pessoais (Gmail, Hotmail, etc) não são aceitos.'
          };
        }
        
        return { 
          isValid: true, 
          normalizedValue: normalizarEmail(userInput)
        };
      }

      case 'empresa': {
        const input = userInput.trim();
        const inputLower = input.toLowerCase();

        // Detecta negação — usuário disse que não é a empresa sugerida
        const negacoes = ['não', 'nao', 'nope', 'no', 'outra', 'não é essa', 'nao e essa', 'é outra', 'e outra', 'não é', 'errado', 'errada', 'incorreto'];
        const isNegacao = negacoes.some(n => inputLower === n || inputLower.includes(n));

        if (isNegacao) {
          return {
            isValid: false,
            normalizedValue: input,
            feedback: 'Sem problema! Qual é o nome correto da sua empresa?'
          };
        }

        // Detecta confirmação do nome sugerido pelo domínio do email
        const confirmacoes = ['sim', 's', 'isso', 'é essa', 'e essa', 'essa mesmo', 'essa mesma', 'correto', 'certo', 'exato', 'confirmo', 'yes', 'yep', 'ok'];
        const isConfirmacao = confirmacoes.some(c => inputLower === c || inputLower.startsWith(c + ' '));

        if (isConfirmacao && data.email) {
          const dominio = data.email.split('@')[1] || '';
          const nomeEmpresaSugerido = dominio
            .replace(/\.(com\.br|com|ai|io|net|org|co|br|app|dev)$/i, '')
            .split('.')
            .map(p => p.charAt(0).toUpperCase() + p.slice(1))
            .join(' ');
          return {
            isValid: true,
            normalizedValue: nomeEmpresaSugerido,
          };
        }

        if (input.length < 2) {
          return {
            isValid: false,
            normalizedValue: input,
            feedback: 'Por favor, informe o nome da sua empresa (mínimo 2 caracteres).'
          };
        }
        
        return { 
          isValid: true, 
          normalizedValue: normalizarEmpresa(input)
        };
      }

      case 'segmento': {
        if (userInput.trim().length < 3) {
          return {
            isValid: false,
            normalizedValue: userInput,
            feedback: 'Por favor, informe o segmento da empresa (mínimo 3 caracteres). Exemplo: Tecnologia, Varejo, Saúde'
          };
        }
        
        return { 
          isValid: true, 
          normalizedValue: normalizarSegmento(userInput)
        };
      }

      case 'faturamento': {
        // Valores vindos do dropdown são aceitos diretamente
        const isDropdownValue = FATURAMENTOS.some(f => f.value === userInput);
        if (isDropdownValue) {
          const opt = FATURAMENTOS.find(f => f.value === userInput)!;
          if (opt.blocked) {
            return {
              isValid: false,
              normalizedValue: userInput,
              shouldBlock: true,
              feedback: 'Entendo! No momento, nossos serviços são mais adequados para empresas com faturamento acima de R$ 500 mil/ano. Quando sua empresa atingir esse patamar, ficaremos felizes em conversar sobre como podemos ajudar com soluções de IA! 🚀'
            };
          }
          return { isValid: true, normalizedValue: userInput };
        }

        const contemNumero = /\d/.test(userInput);
        if (!contemNumero) {
          return {
            isValid: false,
            normalizedValue: userInput,
            feedback: 'Por favor, informe o faturamento anual. Exemplo: R$ 500.000, 500k, 1 milhão'
          };
        }
        
        return { 
          isValid: true, 
          normalizedValue: normalizarFaturamento(userInput)
        };
      }

      case 'colaboradores': {
        // Valores vindos do dropdown são aceitos diretamente
        const isDropdownValue = COLABORADORES.some(c => c.value === userInput);
        if (isDropdownValue) {
          const opt = COLABORADORES.find(c => c.value === userInput)!;
          if (opt.blocked) {
            return {
              isValid: false,
              normalizedValue: userInput,
              shouldBlock: true,
              feedback: 'Entendo! No momento, nossas soluções são focadas em empresas com estrutura um pouco maior (a partir de 6 colaboradores). Quando sua equipe crescer, teremos prazer em apresentar como a IA pode impulsionar seus resultados! 💪'
            };
          }
          return { isValid: true, normalizedValue: userInput };
        }

        const cleanInput = userInput.replace(/\D/g, '');
        const numero = parseInt(cleanInput);
        
        if (isNaN(numero) || numero < 1 || cleanInput.length === 0) {
          return {
            isValid: false,
            normalizedValue: userInput,
            feedback: 'Por favor, informe um número válido de colaboradores. Exemplo: 50, 100, etc.'
          };
        }
        
        // Validação ICP: bloqueia se tiver menos de 6 colaboradores
        if (numero < 6) {
          return {
            isValid: false,
            normalizedValue: numero.toString(),
            shouldBlock: true,
            feedback: 'Entendo! No momento, nossas soluções são focadas em empresas com estrutura um pouco maior (a partir de 6 colaboradores). Quando sua equipe crescer, teremos prazer em apresentar como a IA pode impulsionar seus resultados! 💪'
          };
        }
        
        return { 
          isValid: true, 
          normalizedValue: numero.toString()
        };
      }

      default:
        return { isValid: true, normalizedValue: userInput };
    }
  };

  const getNextQuestion = (step: string, data: UserData): string => {
    switch (step) {
      case 'telefone':
        return `Ótimo, ${data.nome}! Para continuarmos nossa conversa, qual seria o seu telefone para contato?`;
      
      case 'email':
        return `Perfeito! Agora preciso do seu e-mail corporativo da empresa. Qual seria?`;
      
      case 'empresa': {
        const dominio = data.email?.split('@')[1] || '';
        // Remove sufixos comuns e capitaliza para sugerir o nome da empresa
        const nomeEmpresaSugerido = dominio
          .replace(/\.(com\.br|com|ai|io|net|org|co|br|app|dev)$/i, '')
          .split('.')
          .map(p => p.charAt(0).toUpperCase() + p.slice(1))
          .join(' ');
        return `Legal, ${data.nome}! Você trabalha na **${nomeEmpresaSugerido}** (${dominio}) ou é outra empresa? Pode confirmar ou digitar o nome correto:`;
      }
      
      case 'segmento':
        return `Entendi! E qual o segmento/área de atuação da ${data.empresa}?`;
      
      case 'faturamento':
        return `Ótimo! Para desenharmos a melhor estratégia, qual é o faturamento anual aproximado da ${data.empresa}?`;
      
      case 'colaboradores':
        return `Perfeito! E quantos colaboradores a ${data.empresa} possui atualmente?`;
      
      case 'final':
        return `Excelente, ${data.nome}! Com base no que você me contou sobre a ${data.empresa}, identificamos um grande potencial de otimização com IA.\n\nVamos agendar uma conversa estratégica para apresentarmos soluções personalizadas que podem impulsionar seus resultados?\n\nEscolha o melhor horário abaixo:`;
      
      default:
        return 'Como posso ajudar?';
    }
  };

  const sendWithValue = async (value: string) => {
    if (!value.trim() || isTyping || leadBlocked) return;

    const userMessage = value.trim();
    const currentKey = conversationSteps[currentStep] as keyof UserData;

    // Para telefone, exibe na bolha com DDI formatado: +55 (88) 98189-9242
    const displayMessage = currentKey === 'telefone'
      ? `${phoneDDI} ${userMessage}`
      : userMessage;

    setMessages(prev => [...prev, { role: 'user', content: displayMessage }]);
    setInputValue('');
    setIsTyping(true);

    await new Promise(resolve => setTimeout(resolve, 800));

    const interpretation = await interpretUserResponse(currentKey, userMessage, userData);

    // Se detectou problema, mostra feedback
    if (!interpretation.isValid && interpretation.feedback) {
      setMessages(prev => [...prev, { role: 'bot', content: interpretation.feedback || 'Por favor, tente novamente.' }]);
      setIsTyping(false);
      
      // Se deve bloquear o lead (fora do ICP)
      if (interpretation.shouldBlock) {
        setLeadBlocked(true);
      }
      
      return;
    }

    // Usa o valor normalizado (para telefone, inclui DDI)
    const normalizedValue = currentKey === 'telefone'
      ? `${phoneDDI} ${interpretation.normalizedValue}`
      : interpretation.normalizedValue;

    // Validação do campo atual com valor normalizado
    // Nota: Colaboradores e telefone já foram validados no interpretUserResponse
    const validation = (currentKey === 'colaboradores' || currentKey === 'telefone')
      ? { isValid: true } 
      : validateField(currentKey, normalizedValue);
    
    if (!validation.isValid) {
      setMessages(prev => [...prev, { role: 'bot', content: validation.message || 'Por favor, tente novamente.' }]);
      setIsTyping(false);

      // Se deve bloquear o lead (fora do ICP)
      if (validation.shouldBlock) {
        setLeadBlocked(true);
      }

      inputRef.current?.focus();
      return;
    }

    // Salva dados com valor normalizado
    const newUserData = { ...userData, [currentKey]: normalizedValue };

    // Se for nome completo, separar
    if (currentKey === 'nomeCompleto') {
      const { nome, sobrenome } = separarNome(normalizedValue);
      newUserData.nome = nome;
      newUserData.sobrenome = sobrenome;
    }

    setUserData(newUserData);

    // Aguarda tempo variável baseado no campo (colaboradores é mais rápido)
    const delayTime = currentKey === 'colaboradores' ? 800 : 2000;
    await new Promise(resolve => setTimeout(resolve, delayTime));

    // Próxima pergunta
    const nextStep = currentStep + 1;
    
    if (nextStep < conversationSteps.length) {
      try {
        const botResponse = await getNextQuestion(conversationSteps[nextStep], newUserData);
        setMessages(prev => [...prev, { role: 'bot', content: botResponse }]);
        setCurrentStep(nextStep);

        // Se chegou no final, mostrar Calendly
        if (nextStep === conversationSteps.length - 1) {
          setTimeout(() => {
            setShowCalendly(true);
          }, 1000);
        }
      } catch (error) {
        console.error('Erro ao obter resposta:', error);
        setMessages(prev => [...prev, { 
          role: 'bot', 
          content: 'Desculpe, ocorreu um erro. Por favor, tente novamente.' 
        }]);
      }
    }

    setIsTyping(false);
    inputRef.current?.focus();
  };

  const handleSendMessage = () => sendWithValue(inputValue);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div
      className="flex flex-col items-center w-full min-h-screen p-5 transition-colors duration-300"
      style={{ background: 'var(--chat-bg)' }}
    >
      {/* Botão de tema — canto superior direito, só ícone */}
      <button
        onClick={toggleTheme}
        title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
        className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300 shadow-md hover:scale-110"
        style={{
          background: 'var(--chat-bubble-bot)',
          borderColor: 'var(--chat-input-border)',
          color: 'var(--chat-bubble-bot-txt)',
        }}
      >
        {theme === 'dark' ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
          </svg>
        )}
      </button>

      {/* Banner */}
      <div className="w-full max-w-[800px] mb-5">
        <Image
          src="/chatvolt_cover.jpg"
          alt="Chatvolt"
          width={800}
          height={200}
          className="rounded-lg w-full"
          priority
        />
      </div>

      {/* Messages Container */}
      <div className="w-full max-w-[800px] flex flex-col gap-5 mb-24">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} w-full`}
          >
            {message.role === 'bot' ? (
              <div className="flex items-start gap-4 max-w-full">
                <Image
                  src="/logo.png"
                  alt="Chatvolt"
                  width={50}
                  height={50}
                  className="rounded-2xl shrink-0 object-contain"
                />
                <div
                  className="rounded-[20px] p-5 shadow-lg max-w-full whitespace-pre-wrap transition-colors duration-300"
                  style={{ background: 'var(--chat-bubble-bot)', color: 'var(--chat-bubble-bot-txt)' }}
                >
                  {renderMarkdown(message.content)}
                </div>
              </div>
            ) : (
              <div
                className="rounded-[20px] py-4 px-6 shadow-lg max-w-[80%] break-words transition-colors duration-300 border"
                style={{ background: 'var(--chat-bubble-user)', color: 'var(--chat-bubble-user-txt)', borderColor: 'var(--chat-bubble-user-border)' }}
              >
                {message.content}
              </div>
            )}
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-start gap-4">
            <Image
              src="/logo.png"
              alt="Chatvolt"
              width={50}
              height={50}
              className="rounded-2xl object-contain"
            />
            <div
              className="rounded-[20px] p-5 shadow-lg transition-colors duration-300"
              style={{ background: 'var(--chat-bubble-bot)' }}
            >
              <div className="flex gap-2">
                <span className="w-2 h-2 rounded-full dot-bounce" style={{ background: 'var(--chat-typing-dot)', animationDelay: '0s' }}></span>
                <span className="w-2 h-2 rounded-full dot-bounce" style={{ background: 'var(--chat-typing-dot)', animationDelay: '0.2s' }}></span>
                <span className="w-2 h-2 rounded-full dot-bounce" style={{ background: 'var(--chat-typing-dot)', animationDelay: '0.4s' }}></span>
              </div>
            </div>
          </div>
        )}

        {/* Calendly */}
        {showCalendly && (
          <div className="flex items-start gap-4 max-w-full w-full">
            <Image
              src="/logo.png"
              alt="Chatvolt"
              width={50}
              height={50}
              className="rounded-2xl shrink-0 object-contain"
            />
            <div 
              className="calendly-inline-widget rounded-[20px] shadow-lg overflow-hidden flex-1 transition-colors duration-300"
              style={{ background: 'var(--chat-bubble-bot)', minWidth: '320px', height: '750px', width: '100%' }}
              data-url={`https://calendly.com/d/ctgw-sm7-283/chatvolt-reuniao-comercial?hide_gdpr_banner=1&primary_color=A556F7&text_color=1e293b&first_name=${encodeURIComponent(userData.nome)}&last_name=${encodeURIComponent(userData.sobrenome)}&email=${encodeURIComponent(userData.email)}&a1=${encodeURIComponent(userData.telefone)}&a2=${encodeURIComponent(`Empresa: ${userData.empresa} | Segmento: ${userData.segmento} | Faturamento: ${userData.faturamento} | Colaboradores: ${userData.colaboradores}`)}`}
            />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Container */}
      {!isTyping && !showCalendly && !leadBlocked && (
        <div
          className="fixed bottom-0 left-0 right-0 flex justify-center p-8 backdrop-blur-sm transition-colors duration-300"
          style={{ background: 'var(--chat-footer-bg)' }}
        >
          <div className="w-full max-w-[800px] relative">

            {/* ── STEP TELEFONE: DDI selector + input ── */}
            {currentStep === 1 ? (
              <div
                className="flex items-center w-full rounded-full border-2 overflow-visible pr-[60px] shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-colors duration-300"
                style={{ borderColor: 'var(--chat-input-border)', background: 'var(--chat-input-bg)' }}
              >
                {/* DDI Button */}
                <div ref={ddiRef} className="relative flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowDDIDropdown(prev => !prev)}
                    className="flex items-center gap-1 px-4 py-4 text-sm font-medium whitespace-nowrap hover:opacity-80 transition-colors rounded-l-full"
                    style={{ color: 'var(--chat-input-txt)', borderRight: '1px solid var(--chat-divider)' }}
                  >
                    <span className="text-lg leading-none">
                      {DDI_OPTIONS.find(d => d.code === phoneDDI)?.flag}
                    </span>
                    <span className="text-xs opacity-80">{phoneDDI}</span>
                    <span className="text-[10px] opacity-40">▼</span>
                  </button>

                  {/* DDI Dropdown */}
                  {showDDIDropdown && (
                    <div
                      className="absolute bottom-full left-0 mb-2 rounded-2xl shadow-2xl z-50 min-w-[140px] overflow-hidden border transition-colors duration-300"
                      style={{ background: 'var(--chat-dropdown-bg)', borderColor: 'var(--chat-dropdown-border)' }}
                    >
                      {DDI_OPTIONS.map(option => (
                        <button
                          key={option.code}
                          type="button"
                          onClick={() => { setPhoneDDI(option.code); setShowDDIDropdown(false); }}
                          className="flex items-center gap-3 w-full px-4 py-3 text-sm transition-colors text-left"
                          style={{
                            color: 'var(--chat-dropdown-txt)',
                            background: phoneDDI === option.code ? 'var(--chat-dropdown-active)' : 'transparent',
                          }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--chat-dropdown-hover)')}
                          onMouseLeave={e => (e.currentTarget.style.background = phoneDDI === option.code ? 'var(--chat-dropdown-active)' : 'transparent')}
                        >
                          <span className="text-lg">{option.flag}</span>
                          <span className="font-medium">{option.code}</span>
                          <span className="text-xs ml-auto opacity-50">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Phone input */}
                <input
                  ref={inputRef}
                  type="tel"
                  value={inputValue}
                  onChange={(e) => setInputValue(aplicarMascaraTelefone(e.target.value))}
                  onKeyPress={handleKeyPress}
                  placeholder={DDI_PLACEHOLDER[phoneDDI] ?? '(11) 99999-9999'}
                  className="flex-1 py-4 px-4 bg-transparent text-base outline-none"
                  style={{ color: 'var(--chat-input-txt)' }}
                />

                {/* Send button */}
                <button
                  onClick={handleSendMessage}
                  className="absolute right-[5px] top-1/2 -translate-y-1/2 w-[50px] h-[50px] rounded-full bg-[#3b82f6] text-white flex items-center justify-center cursor-pointer transition-all hover:bg-[#2563eb] hover:scale-105 shadow-[0_4px_15px_rgba(59,130,246,0.4)]"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 translate-x-0.5">
                    <path d="M3.478 2.405a.75.75 0 0 0-.926.94l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.405Z" />
                  </svg>
                </button>
              </div>

            /* ── STEP SEGMENTO: dropdown selector ── */
            ) : currentStep === 4 ? (
              <div ref={segmentoRef} className="relative w-full">
                <button
                  type="button"
                  onClick={() => setShowSegmentoDropdown(prev => !prev)}
                  className="w-full py-4 px-6 pr-16 rounded-full border-2 text-base outline-none shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-300 flex items-center justify-between"
                  style={{ borderColor: 'var(--chat-input-border)', background: 'var(--chat-input-bg)' }}
                >
                  <span style={{ color: inputValue ? 'var(--chat-input-txt)' : 'var(--chat-input-placeholder)' }}>
                    {inputValue || 'Selecione o segmento da sua empresa'}
                  </span>
                  <span className="text-sm mr-12 opacity-50" style={{ color: 'var(--chat-input-txt)' }}>▼</span>
                </button>

                {showSegmentoDropdown && (
                  <div
                    className="absolute bottom-full left-0 right-0 mb-2 rounded-[20px] shadow-2xl z-50 max-h-64 overflow-y-auto border transition-colors duration-300"
                    style={{ background: 'var(--chat-dropdown-bg)', borderColor: 'var(--chat-dropdown-border)' }}
                  >
                    {SEGMENTOS.map(seg => (
                      <button
                        key={seg}
                        type="button"
                        onClick={() => { setInputValue(seg); setShowSegmentoDropdown(false); setTimeout(() => sendWithValue(seg), 50); }}
                        className="flex items-center w-full px-5 py-3 text-sm transition-colors text-left"
                        style={{
                          color: 'var(--chat-dropdown-txt)',
                          borderBottom: '1px solid var(--chat-divider)',
                          background: inputValue === seg ? 'var(--chat-dropdown-active)' : 'transparent',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--chat-dropdown-hover)')}
                        onMouseLeave={e => (e.currentTarget.style.background = inputValue === seg ? 'var(--chat-dropdown-active)' : 'transparent')}
                      >
                        {seg}
                      </button>
                    ))}
                  </div>
                )}

                {inputValue && (
                  <button
                    onClick={handleSendMessage}
                    className="absolute right-[5px] top-1/2 -translate-y-1/2 w-[50px] h-[50px] rounded-full bg-[#3b82f6] text-white flex items-center justify-center cursor-pointer transition-all hover:bg-[#2563eb] hover:scale-105 shadow-[0_4px_15px_rgba(59,130,246,0.4)]"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 translate-x-0.5">
                      <path d="M3.478 2.405a.75.75 0 0 0-.926.94l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.405Z" />
                    </svg>
                  </button>
                )}
              </div>

            /* ── STEP FATURAMENTO: dropdown ── */
            ) : currentStep === 5 ? (
              <div ref={faturamentoRef} className="relative w-full">
                <button
                  type="button"
                  onClick={() => setShowFaturamentoDropdown(prev => !prev)}
                  className="w-full py-4 px-6 pr-16 rounded-full border-2 text-base outline-none shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-300 flex items-center justify-between"
                  style={{ borderColor: 'var(--chat-input-border)', background: 'var(--chat-input-bg)' }}
                >
                  <span style={{ color: inputValue ? 'var(--chat-input-txt)' : 'var(--chat-input-placeholder)' }}>
                    {inputValue || 'Selecione o faturamento anual da empresa'}
                  </span>
                  <span className="text-sm mr-12 opacity-50" style={{ color: 'var(--chat-input-txt)' }}>▼</span>
                </button>

                {showFaturamentoDropdown && (
                  <div
                    className="absolute bottom-full left-0 right-0 mb-2 rounded-[20px] shadow-2xl z-50 overflow-hidden border transition-colors duration-300"
                    style={{ background: 'var(--chat-dropdown-bg)', borderColor: 'var(--chat-dropdown-border)' }}
                  >
                    {FATURAMENTOS.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => { setInputValue(opt.value); setShowFaturamentoDropdown(false); setTimeout(() => sendWithValue(opt.value), 50); }}
                        className="flex items-center justify-between w-full px-5 py-3 text-sm transition-colors text-left"
                        style={{
                          color: opt.blocked ? 'rgba(150,150,150,0.6)' : 'var(--chat-dropdown-txt)',
                          borderBottom: '1px solid var(--chat-divider)',
                          background: inputValue === opt.value ? 'var(--chat-dropdown-active)' : 'transparent',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = opt.blocked ? 'rgba(255,80,80,0.08)' : 'var(--chat-dropdown-hover)')}
                        onMouseLeave={e => (e.currentTarget.style.background = inputValue === opt.value ? 'var(--chat-dropdown-active)' : 'transparent')}
                      >
                        <span>{opt.label}</span>
                        {opt.blocked && <span className="text-[10px] text-red-400 ml-2 opacity-70">fora do perfil</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

            /* ── STEP COLABORADORES: dropdown ── */
            ) : currentStep === 6 ? (
              <div ref={colaboradoresRef} className="relative w-full">
                <button
                  type="button"
                  onClick={() => setShowColaboradoresDropdown(prev => !prev)}
                  className="w-full py-4 px-6 pr-16 rounded-full border-2 text-base outline-none shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-300 flex items-center justify-between"
                  style={{ borderColor: 'var(--chat-input-border)', background: 'var(--chat-input-bg)' }}
                >
                  <span style={{ color: inputValue ? 'var(--chat-input-txt)' : 'var(--chat-input-placeholder)' }}>
                    {inputValue || 'Selecione o número de colaboradores'}
                  </span>
                  <span className="text-sm mr-12 opacity-50" style={{ color: 'var(--chat-input-txt)' }}>▼</span>
                </button>

                {showColaboradoresDropdown && (
                  <div
                    className="absolute bottom-full left-0 right-0 mb-2 rounded-[20px] shadow-2xl z-50 overflow-hidden border transition-colors duration-300"
                    style={{ background: 'var(--chat-dropdown-bg)', borderColor: 'var(--chat-dropdown-border)' }}
                  >
                    {COLABORADORES.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => { setInputValue(opt.value); setShowColaboradoresDropdown(false); setTimeout(() => sendWithValue(opt.value), 50); }}
                        className="flex items-center justify-between w-full px-5 py-3 text-sm transition-colors text-left"
                        style={{
                          color: opt.blocked ? 'rgba(150,150,150,0.6)' : 'var(--chat-dropdown-txt)',
                          borderBottom: '1px solid var(--chat-divider)',
                          background: inputValue === opt.value ? 'var(--chat-dropdown-active)' : 'transparent',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = opt.blocked ? 'rgba(255,80,80,0.08)' : 'var(--chat-dropdown-hover)')}
                        onMouseLeave={e => (e.currentTarget.style.background = inputValue === opt.value ? 'var(--chat-dropdown-active)' : 'transparent')}
                      >
                        <span>{opt.label}</span>
                        {opt.blocked && <span className="text-[10px] text-red-400 ml-2 opacity-70">fora do perfil</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

            /* ── OUTROS STEPS: input padrão ── */
            ) : (
              <>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    currentStep === 0 ? "Digite seu nome completo..." :
                    currentStep === 2 ? "Digite seu e-mail corporativo..." :
                    currentStep === 3 ? "Digite o nome da sua empresa..." :
                    "Digite sua resposta..."
                  }
                  className="w-full py-4 px-6 pr-16 rounded-full border-2 text-base outline-none shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-300 focus:shadow-[0_0_30px_rgba(59,130,246,0.5)]"
                  style={{
                    borderColor: 'var(--chat-input-border)',
                    background: 'var(--chat-input-bg)',
                    color: 'var(--chat-input-txt)',
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  className="absolute right-[5px] top-1/2 -translate-y-1/2 w-[50px] h-[50px] rounded-full bg-[#3b82f6] text-white flex items-center justify-center cursor-pointer transition-all hover:bg-[#2563eb] hover:scale-105 shadow-[0_4px_15px_rgba(59,130,246,0.4)]"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 translate-x-0.5">
                    <path d="M3.478 2.405a.75.75 0 0 0-.926.94l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.405Z" />
                  </svg>
                </button>
              </>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
