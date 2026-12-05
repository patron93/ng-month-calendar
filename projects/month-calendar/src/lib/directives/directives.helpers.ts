/** Runtime shape check behind each `ngTemplateContextGuard`. */
export function hasContextKey(context: unknown, key: string): boolean {
  return typeof context === 'object' && context !== null && key in context;
}
