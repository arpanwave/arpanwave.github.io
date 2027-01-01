import type { Metadata } from "next";

import ProjectPage from "@/components/ui/ProjectPage";

export const metadata: Metadata = {
  title: "Java Hangman",
  description: "A Hangman game for the terminal, written in Java.",
  alternates: { canonical: "/projects/hangman-game/" },
};

const CODE = `import java.io.BufferedReader;
import java.io.FileNotFoundException;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Random;
import java.util.Scanner;

public class Main{

    public static void main(String[] args) {

        String filePath = "src//words.txt";

        ArrayList<String> words = new ArrayList<>();

        try(BufferedReader reader = new BufferedReader(new FileReader(filePath))){

            String line;

            while ((line = reader.readLine()) != null){

                words.add(line.trim());

            }

        }

        catch(FileNotFoundException e){

            System.out.println("File not found.");

        }

        catch(IOException e){

            System.out.println("Something went wrong.");

        }

        Random random = new Random();

        String word = words.get(random.nextInt(words.size()));

        Scanner scanner = new Scanner(System.in);

        ArrayList<Character> wordState = new ArrayList<>();

        int wrongGuess = 0;

        for (int i = 0; i < word.length(); i++){

            wordState.add('_');

        }

        System.out.println();

        System.out.println("*******************************");

        System.out.println("Welcome to Java Hangman Game!!!");

        System.out.println("*******************************");

        System.out.println();

        while(wrongGuess < 6){

            System.out.print(getHangmanArt(wrongGuess));

            System.out.print("Word: ");

            for (char c : wordState){

                System.out.print(c);

            }

            System.out.println();

            System.out.print("Guess a letter: ");

            char guess = scanner.next().toLowerCase().charAt(0);

            System.out.println();

            if (word.indexOf(guess) >= 0){

                for (int i = 0; i < word.length(); i++){

                    if (word.charAt(i) == guess){

                        wordState.set(i, guess);

                    }

                }

                if (!wordState.contains('_')){

                    System.out.println("YOU WIN!!!");

                    System.out.println("Word: " + word);

                    break;

                }

            }

            else {

                wrongGuess++;

            }

            if (wrongGuess >= 6){

                System.out.print(getHangmanArt(wrongGuess));

                System.out.println("GAME OVER!!!");

                System.out.println("Word: " + word);

            }

        }

        scanner.close();

    }

    static String getHangmanArt(int wrongGuess){

        return switch (wrongGuess){

            case 0 -> """

                      

                      

                      

                      """;

            case 1 -> """

                       o

                      

                      

                      """;

            case 2 -> """

                       o

                       |

                      

                      """;

            case 3 -> """

                       o

                      /|

                      

                      """;

            case 4 -> """

                       o

                      /|\\\\

                      

                      """;

            case 5 -> """

                       o

                      /|\\\\

                      /

                      """;

            case 6 -> """

                       o

                      /|\\\\

                      / \\\\

                      """;

            default -> "";

        };

    }

}`;

export default function HangmanPage() {
  return (
    <ProjectPage
      title="Java Hangman"
      repo="https://github.com/arpanwave/java-hangman"
      glow="#b99bff"
      code={CODE}
      fileName="Main.java"
      text="A Hangman game for the terminal. It reads a list of words from a file, picks one at random and lets you guess one letter at a time. Six wrong guesses end the game. This is the full source."
    />
  );
}
