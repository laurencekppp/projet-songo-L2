#include "songo.h"
#include <SDL2/SDL.h>
#include <stdio.h>

#define CASE_W 90
#define CASE_H 90
#define MARGIN_X 80
#define MARGIN_Y 150
#define GAP 10

static SDL_Rect case_rect (int rangee,int index){
    int x= MARGIN_X + index*(CASE_W + GAP);
    int y = (rangee ==0) ? MARGIN_Y: MARGIN_Y +CASE_H +GAP*4;
    return (SDL_Rect){x,y,CASE_W,CASE_H};
}

static void draw_circle(SDL_Renderer *r, int cx,int cy,int radius){
    for (int dy = -radius; dy <= radius; dy++)
    {
        for (int dx = -radius; dx <= radius; dx++)
        {
            if (dx*dy + dy*dy <= radius*radius)
            {
                SDL_RenderDrawPoint(r,cx+dx,cy+dy);
            }
            
        }
        
    }
    
}

void render_plateau(SDL_Renderer *r,Songo *s){
    SDL_SetRenderDrawColor(r,139,90,43,255);
    SDL_RenderClear(r);

    for (int rangee = 0; rangee < 2; rangee++)
    {
        for ( int index= 0; index< CASE_JOUEUR; index++)
        {
            SDL_Rect rect = case_rect(rangee,index);
            int sel = (s->case_selectionnee == index && rangee == s->tour);
            SDL_SetRenderDrawColor(r,sel ? 200:160,sel ? 80:120,sel? 20:50,255);
            SDL_RenderFillRect(r,&rect);

            SDL_SetRenderDrawColor(r,80,40,10,255);
            SDL_RenderDrawRect(r,&rect);

            int g = s->case_joueur[rangee][index];
            int cx = rect.x + CASE_W/2;
            int cy = rect.y + CASE_H/2;
            SDL_SetRenderDrawColor(r,34,139,34,255);

            int positions[9][2] ={
                {0,0},{-20,0},{20,0},{0,-20},{0,20},
                {-20,-20},{20.-20},{-20,20},{20,20}
            };
            int n= g <9 ? g:9;
            for (int k = 0; k < n; k++)
            {
                draw_circle(r,cx+positions[k][0],cy+positions[k][1],8);
            }
            
        }
        SDL_SetRenderDrawColor(r,50,30,10,255);
        SDL_Rect r_face = {10,MARGIN_Y,60,CASE_H};
        SDL_Rect r_dos = {10,MARGIN_Y + CASE_H + GAP*4,60,CASE_H};
        SDL_
        }
    }
    
}