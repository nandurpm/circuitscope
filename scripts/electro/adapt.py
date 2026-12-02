from pathlib import Path
import re,sys
src=Path(sys.argv[1])/'app/src/main/java/com/electrokit/app/domain'
dst=Path('engine')
for name in ('Engineering','Calculators','Messages','UnitCatalog','UnitConversions','WorkbenchTools','NumericFilter'):
 s=(src/(name+'.kt')).read_text()
 def sub(a,b):
  global s
  s,n=re.subn(a,lambda _:b,s,flags=re.M)
  assert n,a
 if name=='Engineering':
  sub(r'import java\..+\n','')
  s=s.replace('Regex("(?i)meg")','Regex("meg", RegexOption.IGNORE_CASE)')
  sub(r'BigDecimal\.valueOf\(if \(value == 0\.0\) 0\.0 else value\)\s*\.round\(MathContext\(4, RoundingMode\.HALF_UP\)\)\s*\.stripTrailingZeros\(\)\s*\.toPlainString\(\)','numberText(value, 4)')
  sub(r'val decimal = BigDecimal\.valueOf\(if \(value == 0\.0\) 0\.0 else value\)\s*val plain = \(if \(abs\(value\) < 1e6\) decimal\.round\(MathContext\(6, RoundingMode\.HALF_UP\)\) else decimal\)\s*\.stripTrailingZeros\(\)\.toPlainString\(\)','val plain = numberText(value, if (abs(value) < 1e6) 6 else 17)')
  sub(r'String\.format\(Locale\.US, "%.6g", (value|scaled)\)', 'PLACEHOLDER')
  # The unscaled out-of-range branch must use the original value; other branches use scaled.
  s=s.replace('PLACEHOLDER','significant(value, 6)',1).replace('PLACEHOLDER','significant(scaled, 6)')
  sub(r'BigDecimal\.valueOf\(v\)\.stripTrailingZeros\(\)\.toPlainString\(\)','numberText(v, 17)')
  sub(r'"%02d"\.format\(Locale\.US, ix \+ 1\)','(ix + 1).toString().padStart(2, \'0\')')
 if name=='Calculators':
  sub(r'java\.math\.BigDecimal\.valueOf\(value\)\s*\.stripTrailingZeros\(\)\s*\.toPlainString\(\)','numberText(value, 17)')
  sub(r'        \} catch \(e: java\.util\.concurrent\.CancellationException\) \{\n            throw e\n','')
 if name=='WorkbenchTools':
  sub(r'val value = java\.math\.BigInteger\(input, base!!\)[\s\S]*?else "\\nASCII: not a printable single-byte character"','formatRadix(input, base!!)')
  sub(r'\.lowercase\(java\.util\.Locale\.ROOT\)','.lowercase()')
  sub(r'java\.math\.BigDecimal\.valueOf\(it \* nonnegative\(2\)\)\.setScale\(2, java\.math\.RoundingMode\.HALF_UP\)\.toPlainString\(\)','moneyText(it * nonnegative(2))')
 (dst/(name+'.kt')).write_text(s)
