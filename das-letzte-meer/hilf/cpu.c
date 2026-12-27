#include <string.h>
#include <stdlib.h>
char *LLVMGetHostCPUName(void){ const char*n=getenv("LP_CPU"); return strdup(n?n:"haswell"); }
