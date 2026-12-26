# Métricas de adopción / Adoption metrics

El flujo **Weekly npm downloads** publica un resumen semanal en el apartado Summary de GitHub Actions. Compara ventanas UTC de 7 y 28 días completos con sus periodos anteriores. Si npm no entrega un día, el resumen indica datos incompletos. También puedes ejecutar

```sh
pnpm run report:adoption
```

Las descargas no identifican usuarios únicos y pueden incluir CI, cachés y reinstalaciones. Evalúa la tendencia durante varias semanas.

## Revisión semanal

- En **GitHub → Insights → Traffic**, registra visitantes únicos, clones y referencias. GitHub muestra una ventana limitada de 14 días.
- Revisa dependientes públicos y proyectos que mencionan el paquete. Los resultados públicos representan una muestra.
- Registra consultas, incidencias y comentarios de desarrolladores. Enlaza ejemplos útiles desde la documentación.
- Las visitas a npm y las conversiones desde documentación no se pueden deducir de las descargas. El playground no incorpora analítica ni identificadores. Para medir conversiones haría falta una solución de analítica con consentimiento y una definición explícita del evento.

| Semana UTC | Descargas 7d | Visitantes únicos GitHub | Referencias | Feedback |
| --- | ---: | ---: | --- | --- |
| Fecha | | | | |

## Share useful examples

Comparte el [inicio rápido](./first-steps.md) y el [playground](https://dgerardoflores.github.io/secured-storage/) cuando resuelvan una necesidad concreta de la comunidad. Pide comentarios sobre la integración y registra los problemas reproducibles.
