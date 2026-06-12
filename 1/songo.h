#ifndef Songo_H
#define Songo_H

#include <SDL2/SDL.h>
#define GRAINE_INIT 4
#define CASE_JOUEUR 6
#define CASE_GAGNANT 2
#define TOTAL_GRAINE 48

#define SCREEN_W 900
#define SCREEN_H 500

/*********PRESENTATION DU PLATEAU
face:tableau[0][0..6]
dos:tableau[0][0..6]
index 0 = case du joueur concerne
*********************************/

typedef struct plateau{
int case_gagnant[CASE_GAGNANT];
int case_joueur[CASE_JOUEUR];
int case_selectionnee;
int reserve[2];
int tour;
int gagnant;
}Songo;

void s_init_songo(Songo *s);

int s_coup_valide(Songo *s,int joueur,int case_index);

void verifier_fin(Songo *s);

void rentrer_plateau(SDL_RENDER *r,Songo *s);
int get_case_clique(Songo *s ,int mx,int my);
#endif