import { TypeContenu } from "../generated/prisma";


export type cours = {
  id: number;
  titre: string ;
  typeContenu: TypeContenu;
  contenuTexte: string | null;
  videoPath: string | null;
};


 