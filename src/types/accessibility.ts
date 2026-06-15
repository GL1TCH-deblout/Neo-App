export interface AccessibilitySettings {
  modoAcessivel: boolean;
  altoContraste: boolean;
  fonteGrande: boolean;
  leitorTela: boolean;
  velocidadeVoz: number;
  pitchVoz: number;
  vibracaoHaptica: boolean;
  reducaoMovimento: boolean;
  navegacaoTeclado: boolean;
}

export const defaultAccessibility: AccessibilitySettings = {
  modoAcessivel: false,
  altoContraste: false,
  fonteGrande: false,
  leitorTela: false,
  velocidadeVoz: 1.0,
  pitchVoz: 1.0,
  vibracaoHaptica: true,
  reducaoMovimento: false,
  navegacaoTeclado: false,
};
