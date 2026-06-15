export interface User {
  uid: string;
  nome: string;
  cpf: string;
  email: string;
  dataNascimento: string;
  criadoEm: Date;
  configuracoes: UserSettings;
}

export interface UserSettings {
  tema: 'claro' | 'escuro';
  velocidadeVoz: number;
  modoAcessivel: boolean;
  idioma: string;
  altoContraste: boolean;
  fonteGrande: boolean;
  vibracaoHaptica: boolean;
}

export const defaultSettings: UserSettings = {
  tema: 'escuro',
  velocidadeVoz: 1.0,
  modoAcessivel: false,
  idioma: 'pt-BR',
  altoContraste: false,
  fonteGrande: false,
  vibracaoHaptica: true,
};
