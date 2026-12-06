namespace Irminsul.Application.Exceptions;

public sealed class ExternalCatalogException(Exception innerException)
    : Exception("Não foi possível consultar o catálogo de origem. Tente novamente mais tarde.", innerException)
{
}

public sealed class UnsupportedCharacterException()
    : Exception("O registro de origem contém dados que o catálogo da V1 ainda não aceita.")
{
}
