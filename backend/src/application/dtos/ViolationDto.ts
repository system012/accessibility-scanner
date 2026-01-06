export interface ViolationDto {
  ruleId: string;
  impact: string;
  description: string;
  helpUrl: string;
  nodes: Array<{
    html: string;
    target: string[];
  }>;
}
