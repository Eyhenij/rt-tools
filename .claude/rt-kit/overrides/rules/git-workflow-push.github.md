## This tree

- **The showcase frames of a branch and of a PR are the stories its edit reaches, by the owner's word;
  the whole set is shot by the daily run.** The push set and the pipeline step on a PR into `main` give
  `test:affected` a base, and the target `visual` turns it into `--affected <base>`; the daily and manual run
  of the pipeline on `main` goes with `--all`, without a base, and shoots every story.
