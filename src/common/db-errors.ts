export function isDuplicateError(err: any): boolean {
  return err?.code === 'ER_DUP_ENTRY' || err?.driverError?.code === 'ER_DUP_ENTRY';
}

export function isForeignKeyError(err: any): boolean {
  const code = err?.code ?? err?.driverError?.code;
  return code === 'ER_ROW_IS_REFERENCED_2' || code === 'ER_ROW_IS_REFERENCED';
}